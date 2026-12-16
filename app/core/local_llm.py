"""
Phase 7 — local LLM explanation generation via Ollama.

Architectural boundary this module exists to enforce: the LLM only ever
*explains* findings that clinical_safety_service already computed
deterministically (interaction pairs, allergy conflicts, duplicates) — it
never decides what counts as a conflict and it never sees a patient's full
record, only the small structured findings dict. It also never leaves the
local machine for clinical safety explanations. Patient chat can separately
opt in to a configured hosted model for general questions. If Ollama isn't running (very
likely true in CI/tests, and possibly in a developer's environment too),
every function here fails closed to a deterministic templated string —
explanation quality degrades, but a safety check can never silently pass
(or silently hang) just because the local model is unavailable.
"""

import json
import logging
import urllib.error
import urllib.request
from urllib.parse import quote
import threading

from app.core.config import settings

_llm_semaphore = threading.Semaphore(2)
logger = logging.getLogger(__name__)


def _call_ollama(prompt: str) -> str | None:
    if not settings.LOCAL_LLM_ENABLED:
        return None

    body = json.dumps({
        "model": settings.LOCAL_LLM_MODEL,
        "prompt": prompt,
        "stream": False,
    }).encode("utf-8")

    request = urllib.request.Request(
        f"{settings.LOCAL_LLM_BASE_URL}/api/generate",
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        if not _llm_semaphore.acquire(timeout=5.0):
            return None
        
        try:
            with urllib.request.urlopen(request, timeout=settings.LOCAL_LLM_TIMEOUT_SECONDS) as response:
                raw_data = response.read(65536)
                if response.read(1):  # if more data is available, it exceeded 64KB
                    return None
                payload = json.loads(raw_data.decode("utf-8"))
                text = payload.get("response", "").strip()
                return text or None
        finally:
            _llm_semaphore.release()
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError):
        # Connection refused (Ollama not running), DNS failure, timeout,
        # malformed response — all treated the same: no explanation
        # available right now, caller falls back to a template.
        return None


def explain_safety_findings(findings: dict) -> str | None:
    """
    Best-effort plain-language summary of a full_safety_check() result.
    Returns None on any failure — callers must have a non-LLM fallback ready
    (see clinical_safety_service._template_explanation) and must never block
    on or fail because this returned None.
    """
    prompt = (
        "You are summarizing a clinical safety check for a doctor reviewing "
        "a new prescription. Given the structured findings below (already "
        "computed by rule-based logic — do not add or remove findings, only "
        "explain them in plain language), write a concise 2-3 sentence "
        "summary a busy clinician can read in a few seconds. Do not give "
        "dosing advice or suggest alternative medications.\n\n"
        f"Findings (JSON): {json.dumps(findings)}"
    )
    return _call_ollama(prompt)


def _call_gemini(instructions: str, question: str) -> str | None:
    model = quote(settings.GEMINI_MODEL, safe="")
    request = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps({
            "systemInstruction": {"parts": [{"text": instructions}]},
            "contents": [{"role": "user", "parts": [{"text": question}]}],
            "generationConfig": {"maxOutputTokens": 2048},
        }).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": settings.GEMINI_API_KEY.get_secret_value(),
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=settings.GEMINI_TIMEOUT_SECONDS) as response:
            body = response.read(65537)
        if len(body) > 65536:
            return None
        payload = json.loads(body)
        candidates = payload["candidates"]
        if not candidates or candidates[0].get("finishReason") != "STOP":
            logger.warning("Gemini returned no completed candidate")
            return None
        parts = candidates[0]["content"]["parts"]
        return " ".join(part["text"] for part in parts if "text" in part and not part.get("thought")).strip() or None
    except urllib.error.HTTPError as exc:
        logger.warning("Gemini request returned HTTP %s", exc.code)
        return None
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as exc:
        reason = exc.reason if isinstance(exc, urllib.error.URLError) else exc
        logger.warning("Gemini request failed: %s", type(reason).__name__)
        return None


def answer_patient_question(question: str, *, allow_hosted: bool = False) -> str | None:
    """
    Patient-facing medical assistant. Strongly sandboxed.

    Security layers applied (Phase 5):
      1. check_prompt_safety() — rejects injection attempts, out-of-scope topics,
         and redacts any PHI the patient typed before it reaches the LLM
      2. enforce_response_boundary() — redacts PHI from LLM output, strips injected
         system markers, and truncates verbose data-dump responses
    """
    from app.core.phi_guardrails import check_prompt_safety, enforce_response_boundary

    if not isinstance(question, str):
        return "Invalid input."

    # ── Phase 5: prompt safety gate ─────────────────────────────────────────
    safety = check_prompt_safety(question)
    if not safety.is_safe:
        # Return a safe, generic decline — never echo back the blocked reason
        # verbatim to avoid training the attacker on which pattern triggered it.
        return (
            "I'm not able to help with that request. "
            "Please ask a general health or medication question and I'll do my best to assist. "
            "For urgent concerns, please contact your doctor directly."
        )

    # Use the sanitized prompt (PHI redacted) — not the raw user input
    sanitized_question = safety.sanitized_prompt

    instructions = (
        "You are CryptCare's AI Medical Assistant interacting directly with a patient. "
        "You help patients understand medications and general health concepts. "
        "CRITICAL RULES: "
        "1. Do not diagnose any condition. "
        "2. Do not suggest or prescribe new medications or treatments. "
        "3. Do not advise on changing medication dosages or stopping medications. "
        "4. Keep your answers concise, reassuring, and educational. "
        "5. Always recommend consulting their doctor for specific or urgent concerns. "
        "6. Never repeat back any personal information (names, dates, IDs) the patient mentioned. "
        "If the patient asks anything that violates these rules, gently decline and tell them to ask their doctor."
    )

    if allow_hosted and settings.GEMINI_API_KEY.get_secret_value() and sanitized_question == question:
        raw_response = _call_gemini(instructions, sanitized_question)
    else:
        raw_response = _call_ollama(f"{instructions}\n\nPatient Question: {sanitized_question}")
    if raw_response is None:
        return None

    # ── Phase 5: response boundary enforcement ───────────────────────────────
    return enforce_response_boundary(raw_response, max_length=2000)
