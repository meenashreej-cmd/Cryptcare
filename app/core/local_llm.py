"""
Phase 7 — local LLM explanation generation via Ollama.

Architectural boundary this module exists to enforce: the LLM only ever
*explains* findings that clinical_safety_service already computed
deterministically (interaction pairs, allergy conflicts, duplicates) — it
never decides what counts as a conflict and it never sees a patient's full
record, only the small structured findings dict. It also never leaves the
API host: this calls a loopback runtime, never a hosted model API, so no
PHI-adjacent text crosses the trust boundary. If Ollama isn't running (very
likely true in CI/tests, and possibly in a developer's environment too),
every function here fails closed to a deterministic templated string —
explanation quality degrades, but a safety check can never silently pass
(or silently hang) just because the local model is unavailable.
"""

import json
import urllib.error
import urllib.request
import threading

from app.core.config import settings

_llm_semaphore = threading.Semaphore(2)


class _NoModelRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        # Never let a local runtime redirect a private prompt elsewhere.
        return None


_local_http = urllib.request.build_opener(urllib.request.ProxyHandler({}), _NoModelRedirect())


def _call_ollama(prompt: str) -> str | None:
    """Ask the selected local runtime to generate a short answer, or fail closed."""
    if not settings.LOCAL_LLM_ENABLED:
        return None

    use_llama_cpp = settings.LOCAL_LLM_BACKEND == "llama_cpp"
    if use_llama_cpp:
        path = "/v1/chat/completions"
        payload = {
            "model": settings.LOCAL_LLM_MODEL,
            "messages": [{"role": "user", "content": prompt}],
            "chat_template_kwargs": {"enable_thinking": False},
            "max_tokens": 320, "temperature": 0.2, "stream": False,
        }
    else:
        path = "/api/generate"
        payload = {
            "model": settings.LOCAL_LLM_MODEL, "prompt": prompt,
            "think": False, "stream": False,
            "options": {"num_ctx": settings.LOCAL_LLM_CTX, "num_predict": 320, "temperature": 0.2},
        }

    request = urllib.request.Request(
        settings.LOCAL_LLM_BASE_URL + path,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    if not _llm_semaphore.acquire(timeout=5.0):
        return None
    try:
        with _local_http.open(request, timeout=settings.LOCAL_LLM_TIMEOUT_SECONDS) as response:
            raw = response.read(65537)
            if len(raw) > 65536:
                return None
        data = json.loads(raw)
        value = (data["choices"][0]["message"]["content"] if use_llama_cpp else data.get("response"))
        return (value.strip() or None) if isinstance(value, str) else None
    except (urllib.error.URLError, UnicodeError, ValueError, OSError, KeyError, IndexError, AttributeError, TypeError):
        return None
    finally:
        _llm_semaphore.release()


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


def answer_patient_question(question: str) -> str | None:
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
    sanitized_question = safety.sanitized_prompt or question

    prompt = (
        "You are CryptCare's AI Medical Assistant interacting directly with a patient. "
        "You help patients understand medications and general health concepts. "
        "CRITICAL RULES: "
        "1. Do not diagnose any condition. "
        "2. Do not suggest or prescribe new medications or treatments. "
        "3. Do not advise on changing medication dosages or stopping medications. "
        "4. Keep your answers concise, reassuring, and educational. "
        "5. Always recommend consulting their doctor for specific or urgent concerns. "
        "6. Never repeat back any personal information (names, dates, IDs) the patient mentioned. "
        "If the patient asks anything that violates these rules, gently decline and tell them to ask their doctor.\n\n"
        f"Patient Question: {sanitized_question}"
    )

    raw_response = _call_ollama(prompt)
    if raw_response is None:
        return None

    # ── Phase 5: response boundary enforcement ───────────────────────────────
    return enforce_response_boundary(raw_response, max_length=2000)
