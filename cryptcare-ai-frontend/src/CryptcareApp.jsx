import { tamilTopics, tamilReference, runRotationExercise } from "./demoTools.js";
import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import api, {
  authService, vaultService, consentService, nursingService,
  fraudService, insuranceService, auditService, notificationService,
  adminService, bloodBankService, labService, hospitalService,
  appointmentService,
} from "./api";
import LandingPage from "./LandingPage";
import LoginPage from "./LoginPage";
import RegisterPage from "./RegisterPage";
import cryptcareIcon from "./assets/cryptcare_icon.png";
import {
  ShieldCheck, ShieldAlert, Shield, Lock, Unlock, Fingerprint, KeyRound,
  LayoutDashboard, FolderLock, FileText, Pill, AlertTriangle, FlaskConical,
  HeartPulse, Bot, Inbox, History, Siren, Users, Search, Stethoscope,
  ClipboardCheck, QrCode, ScanLine, CalendarClock, PackageSearch, FlaskRound,
  BadgeCheck, Activity, BarChart3, ScrollText, Settings, Bell, Sun, Moon,
  ChevronDown, X, Check, Upload, Eye, EyeOff, LogOut, Plus, Clock, MapPin,
  Phone, Droplet, UserCog, Building2, Server, Radar, Sparkles, ChevronRight,
  Send, FileSignature, TimerReset, ShieldX, Zap, TrendingUp, AlertOctagon,
  CircleUser, Filter, Download, MoreHorizontal, RefreshCw
} from "lucide-react";
import {
  ResponsiveContainer, LineChart, Line, AreaChart, Area, BarChart, Bar,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, RadialBarChart,
  RadialBar, Legend
} from "recharts";

/* ---------------------------------------------------------------------- */
/* DESIGN TOKENS + GLOBAL STYLE                                           */
/* ---------------------------------------------------------------------- */

const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

    .mv-root{
      --teal:#0FB6AA; --teal-deep:#0A8A82; --teal-glow: rgba(15,182,170,0.35);
      --blue:#2F6FE0; --blue-deep:#1E4FB8; --blue-glow: rgba(47,111,224,0.30);
      --amber:#F2A93B; --red:#E5484D; --green:#22C58B;
      --font-display:'Sora', sans-serif; --font-body:'Inter', sans-serif; --font-mono:'JetBrains Mono', monospace;
    }
    .mv-root.light{
      --bg:#EEF4F7; --bg-2:#E4EDF1; --panel: rgba(255,255,255,0.72); --panel-solid:#ffffff;
      --border: rgba(15,40,60,0.10); --text:#0B1E33; --text-dim:#5B7184; --text-faint:#8CA1B0;
      --grid-line: rgba(15,90,90,0.05);
    }
    .mv-root.dark{
      --bg:#050D17; --bg-2:#08131F; --panel: rgba(15,28,42,0.55); --panel-solid:#0B1A28;
      --border: rgba(120,190,200,0.14); --text:#E7F1F5; --text-dim:#90A8B8; --text-faint:#5C7587;
      --grid-line: rgba(120,190,200,0.05);
    }
    .mv-root{
      font-family: var(--font-body); color:var(--text); background:var(--bg);
      min-height:100%; position:relative; transition: background .3s, color .3s;
    }
    .mv-root::before{
      content:''; position:fixed; inset:0; pointer-events:none; z-index:0;
      background-image:
        linear-gradient(var(--grid-line) 1px, transparent 1px),
        linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
      background-size: 38px 38px;
    }
    .mv-font-display{ font-family: var(--font-display); }
    .mv-font-mono{ font-family: var(--font-mono); letter-spacing: 0.01em; }

    .mv-glass{
      background: var(--panel);
      border: 1px solid var(--border);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-radius: 18px;
      box-shadow: 0 1px 0 rgba(255,255,255,0.04) inset, 0 10px 30px -15px rgba(0,0,0,0.25);
    }
    .mv-glass-hover{ transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease; }
    .mv-glass-hover:hover{ transform: translateY(-2px); border-color: var(--teal); box-shadow: 0 14px 34px -16px var(--teal-glow); }

    .mv-chip{ display:inline-flex; align-items:center; gap:6px; padding:3px 10px; border-radius:999px; font-size:11px; font-weight:600; font-family:var(--font-mono); letter-spacing:.03em; }
    .mv-chip.teal{ background: var(--teal-glow); color: var(--teal-deep); }
    .mv-chip.blue{ background: var(--blue-glow); color: var(--blue-deep); }
    .mv-chip.amber{ background: rgba(242,169,59,0.18); color:#a86c10; }
    .mv-chip.red{ background: rgba(229,72,77,0.16); color:#c92b30; }
    .mv-chip.green{ background: rgba(34,197,139,0.16); color:#168f63; }
    .mv-root.dark .mv-chip.amber{ color:#F2A93B; } .mv-root.dark .mv-chip.red{ color:#ff7a7e; } .mv-root.dark .mv-chip.green{ color:#5fe6b6; } .mv-root.dark .mv-chip.blue{ color:#8fb3ff; } .mv-root.dark .mv-chip.teal{ color:#7fe9de; }

    .mv-dot{ width:7px; height:7px; border-radius:50%; display:inline-block; }
    .mv-pulse{ box-shadow:0 0 0 0 currentColor; animation: mv-pulse 2s infinite; }
    @keyframes mv-pulse{ 0%{box-shadow:0 0 0 0 currentColor;} 70%{box-shadow:0 0 0 6px transparent;} 100%{box-shadow:0 0 0 0 transparent;} }

    .mv-btn{ display:inline-flex; align-items:center; gap:7px; font-weight:600; font-size:13px; padding:9px 16px; border-radius:11px; transition:.15s; cursor:pointer; border:1px solid transparent; }
    .mv-btn-primary{ background: linear-gradient(135deg, var(--teal), var(--blue)); color:#fff; box-shadow: 0 8px 20px -8px var(--teal-glow); }
    .mv-btn-primary:hover{ filter:brightness(1.08); }
    .mv-btn-ghost{ background: transparent; border-color: var(--border); color: var(--text); }
    .mv-btn-ghost:hover{ border-color: var(--teal); color: var(--teal-deep); }
    .mv-btn-danger{ background: rgba(229,72,77,0.12); color:#c92b30; border-color: rgba(229,72,77,0.3); }
    .mv-btn-danger:hover{ background: rgba(229,72,77,0.2); }

    .mv-sidebar-item{ display:flex; align-items:center; gap:11px; padding:10px 13px; border-radius:11px; font-size:13.5px; font-weight:500; color:var(--text-dim); cursor:pointer; transition:.15s; border:1px solid transparent; }
    .mv-sidebar-item:hover{ background: var(--panel); color:var(--text); }
    .mv-sidebar-item.active{ background: linear-gradient(135deg, var(--teal-glow), var(--blue-glow)); color: var(--text); border-color: var(--border); font-weight:600; }

    .mv-scan-line{ position:relative; overflow:hidden; }
    .mv-track{ font-family:var(--font-mono); font-size:11px; color:var(--text-faint); white-space:nowrap; }

    .mv-table{ width:100%; border-collapse: collapse; font-size:13px; }
    .mv-table th{ text-align:left; padding:9px 12px; color:var(--text-faint); font-weight:600; font-size:11px; text-transform:uppercase; letter-spacing:.04em; border-bottom:1px solid var(--border); }
    .mv-table td{ padding:11px 12px; border-bottom:1px solid var(--border); color:var(--text); }
    .mv-table tr:hover td{ background: var(--panel); }

    .mv-input{ width:100%; padding:9px 12px; border-radius:10px; border:1px solid var(--border); background:var(--panel-solid); color:var(--text); font-size:13px; outline:none; }
    .mv-input:focus{ border-color: var(--teal); }

    .mv-modal-backdrop{ position:fixed; inset:0; background:rgba(5,13,23,0.55); backdrop-filter: blur(4px); z-index:50; display:flex; align-items:center; justify-content:center; padding:16px; }

    .mv-progress-track{ height:6px; border-radius:999px; background: var(--border); overflow:hidden; }
    .mv-progress-fill{ height:100%; border-radius:999px; background: linear-gradient(90deg, var(--teal), var(--blue)); }

    .mv-scroll::-webkit-scrollbar{ width:6px; height:6px; }
    .mv-scroll::-webkit-scrollbar-thumb{ background: var(--border); border-radius:10px; }

    @keyframes mv-marquee{ from{ transform: translateY(0); } to { transform: translateY(-50%); } }
    .mv-marquee-track{ animation: mv-marquee 24s linear infinite; }
    .mv-marquee-track:hover{ animation-play-state: paused; }
    .mv-marquee-track.is-paused{ animation-play-state: paused; }

    .mv-focusable:focus-visible{ outline:2px solid var(--teal); outline-offset:2px; }
  `}</style>
);

/* ---------------------------------------------------------------------- */
/* NAV + ROLE METADATA (UI only — no PHI)                                */
/* ---------------------------------------------------------------------- */

const NAV = {
  patient: [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "vault", label: "Digital Health Vault", icon: FolderLock },
    { id: "appointments", label: "My Appointments", icon: CalendarClock },
    { id: "prescriptions", label: "Prescription History", icon: FileText },
    { id: "allergies", label: "Allergy Records", icon: AlertTriangle },
    { id: "medications", label: "Medication History", icon: Pill },
    { id: "vaccinations", label: "Vaccinations", icon: ShieldCheck },
    { id: "labs", label: "Laboratory Reports", icon: FlaskConical },
    { id: "emergency", label: "Emergency Information", icon: Siren },
    { id: "ai", label: "AI Medical Assistant", icon: Bot },
    { id: "vitals", label: "Vitals History", icon: HeartPulse },
    { id: "access-requests", label: "Access Requests", icon: Inbox },
    { id: "active-consents", label: "Active Consents", icon: ShieldCheck },
    { id: "access-history", label: "Access History", icon: History },
    { id: "fraud", label: "Fraud Alerts", icon: ShieldAlert },
    { id: "claims", label: "My Insurance Claims", icon: FileText },
    { id: "blood", label: "Blood Requests", icon: Droplet },
  ],
  doctor: [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "appointments", label: "My Appointments", icon: CalendarClock },
    { id: "search", label: "Patient Search", icon: Search },
    { id: "prescribe", label: "Create Prescription", icon: FileSignature },
    { id: "clinical-ai", label: "AI Clinical Safety", icon: Sparkles },
    { id: "history", label: "Patient History", icon: History },
    { id: "care-team", label: "Care Team Management", icon: Users },
    { id: "blood", label: "Blood Requests", icon: Droplet },
  ],
  nurse: [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "meds", label: "Medication Administration", icon: ClipboardCheck },
    { id: "vitals", label: "Vitals Management", icon: HeartPulse },
  ],
  pharmacist: [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "verify", label: "Prescription Verification", icon: BadgeCheck },
    { id: "dispense", label: "Dispensing Interface", icon: PackageSearch },
    { id: "interactions", label: "Drug Interaction Warnings", icon: AlertTriangle },
  ],
  insurer: [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "claims", label: "Claims Review", icon: FileText },
    { id: "anomalies", label: "Insurance Anomalies", icon: Radar },
  ],
  blood_bank: [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "inventory", label: "Blood Inventory", icon: Droplet },
    { id: "requests", label: "Blood Requests", icon: Activity },
  ],
  lab: [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "requests", label: "Lab Requests", icon: FlaskConical },
  ],
  admin: [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "ai-center", label: "AI Intelligence Center", icon: Sparkles },
    { id: "security", label: "Security & Threat Center", icon: Radar },
    { id: "audit", label: "Platform Audit Logs", icon: ClipboardCheck },
    { id: "analytics", label: "System Analytics", icon: BarChart3 },
    { id: "users", label: "User Verification", icon: Users },
  ],
  hospital_admin: [
    { id: "overview", label: "Hospital Dashboard", icon: LayoutDashboard },
  ],
};

/* Decorative Trust Ledger events — static, no PHI */
const LEDGER_EVENTS = [
  "AES-256-GCM · vault seal verified",
  "Ed25519 · prescription signature OK",
  "RBAC · doctor-scope granted",
  "AUDIT-LOG · append-only write",
  "MFA-CHALLENGE · TOTP passed",
  "CONSENT · 2h window active",
  "HASH-VERIFY · lab report integrity",
  "KEY-ROTATE · v2 key active",
];

/* Simple data-fetching hook — prevents boilerplate in every view */
function useApi(fetchFn, deps = []) {
  const [revision, setRevision] = useState(0);
  const mutate = useCallback(() => setRevision(value => value + 1), []);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchFn()
      .then(d => { if (active) { setData(d); setLoading(false); } })
      .catch(e => { if (active) { setError(e); setLoading(false); } });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, revision]);
  return { data, loading, error, mutate };
}

const Empty = ({ msg = "No records found." }) => (
  <tr><td colSpan="10" className="text-center py-8 text-gray-400">{msg}</td></tr>
);
const Loading = () => (
  <tr><td colSpan="10" className="text-center py-8 text-gray-400">Loading…</td></tr>
);

/* ---------------------------------------------------------------------- */
/* SMALL SHARED COMPONENTS                                                */
/* ---------------------------------------------------------------------- */

const SectionHeader = ({ icon: Icon, title, desc, action }) => (
  <div className="flex items-start justify-between gap-4 mb-5 flex-wrap">
    <div className="flex items-start gap-3">
      <div className="mv-glass p-2.5 rounded-xl" style={{ color: "var(--teal-deep)" }}><Icon size={20} /></div>
      <div>
        <h2 className="mv-font-display font-bold text-lg leading-tight">{title}</h2>
        {desc && <p className="text-sm mt-0.5" style={{ color: "var(--text-dim)" }}>{desc}</p>}
      </div>
    </div>
    {action}
  </div>
);

const StatCard = ({ icon: Icon, label, value, sub, tone = "teal" }) => (
  <div className="mv-glass mv-glass-hover p-4 rounded-2xl">
    <div className="flex items-center justify-between">
      <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--text-faint)" }}>{label}</span>
      <div className={`mv-chip ${tone}`}><Icon size={12} /></div>
    </div>
    <div className="mv-font-display text-2xl font-bold mt-2">{value}</div>
    {sub && <div className="text-xs mt-1" style={{ color: "var(--text-dim)" }}>{sub}</div>}
  </div>
);

const Card = ({ children, className = "" }) => (
  <div className={`mv-glass p-5 rounded-2xl ${className}`}>{children}</div>
);

const Pill_ = ({ tone = "teal", children }) => <span className={`mv-chip ${tone}`}>{children}</span>;

const EncBadge = () => (
  <span className="mv-chip teal"><Lock size={11} /> AES-256 ENCRYPTED</span>
);

const CatIcon = ({ cat }) => {
  const map = { "Prescriptions": FileText, "Lab Reports": FlaskConical, "Allergies": AlertTriangle, "Medication History": Pill, "Emergency Data": Siren };
  const I = map[cat] || FileText;
  return <I size={16} />;
};

function RiskTone(level) {
  if (level === "High" || level === "Severe") return "red";
  if (level === "Medium" || level === "Moderate") return "amber";
  return "green";
}

const drugInteractions = [
  { pair: "Atorvastatin + Clarithromycin", risk: "Severe", note: "Increased risk of myopathy/rhabdomyolysis. Avoid combination if possible." },
  { pair: "Lisinopril + Potassium Supplements", risk: "Moderate", note: "Monitor for hyperkalemia. Check serum K+ after 1 week." },
  { pair: "Ibuprofen + Aspirin", risk: "Low", note: "May decrease antiplatelet effect of aspirin. Separate dosing by 2 hours." }
];

const similarCases = [
  { id: "CASE-001", match: 89, condition: "Hypertension + Diabetes", outcome: "BP controlled", success: 92 },
  { id: "CASE-002", match: 76, condition: "COPD Management", outcome: "Symptom improvement", success: 84 },
  { id: "CASE-003", match: 68, condition: "Post-MI Recovery", outcome: "Full recovery", success: 95 }
];

const fraudHeat = [
  { region: "Doctor Shopping", score: 23 },
  { region: "Prescription Tampering", score: 8 },
  { region: "Break-Glass Abuse", score: 2 }
];

const fraudAlertsData = [
  { id: 1, title: "Unusual prescription pattern", level: "Medium" },
  { id: 2, title: "Emergency access spike", level: "Low" }
];

/* ---------------------------------------------------------------------- */
/* MODALS                                                                 */
/* ---------------------------------------------------------------------- */

const Modal = ({ title, icon: Icon, onClose, children, wide }) => (
  <div className="mv-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="mv-glass rounded-2xl p-6" style={{ width: wide ? 560 : 420, maxWidth: "95vw", maxHeight: "90vh", overflowY: "auto", background: "var(--panel-solid)" }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          {Icon && <Icon size={18} style={{ color: "var(--teal-deep)" }} />}
          <h3 className="font-semibold text-base mv-font-display">{title}</h3>
        </div>
        <button onClick={onClose} className="mv-glass p-1.5 rounded-lg mv-focusable"><X size={15} /></button>
      </div>
      {children}
    </div>
  </div>
);

/* ---------------------------------------------------------------------- */
/* DYNAMIC LIVE TRUST LEDGER                                              */
/* ---------------------------------------------------------------------- */

function formatLedgerTimeAgo(isoString) {
  if (!isoString) return "just now";
  try {
    const diffMs = Date.now() - new Date(isoString).getTime();
    if (diffMs <= 5000 || isNaN(diffMs)) return "just now";
    const sec = Math.floor(diffMs / 1000);
    if (sec < 60) return `${sec}s ago`;
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}m ago`;
    const hrs = Math.floor(min / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  } catch {
    return "just now";
  }
}

function tagToTone(tag) {
  switch (tag) {
    case "AES-256-GCM": return "teal";
    case "Ed25519": return "blue";
    case "RBAC": return "blue";
    case "MFA-CHALLENGE": return "amber";
    case "BREAK-GLASS": return "red";
    case "CRYPTO-SHRED": return "red";
    case "CONSENT": return "green";
    default: return "teal";
  }
}

const TrustLedger = () => {
  const {data,loading,error,mutate}=useApi(()=>auditService.getTrustLedger(25),[]);
  const [entry,select]=useState(null);
  return <Card>
    <div className="flex justify-between items-center">
      <h4 className="font-semibold">Audit ledger</h4>
      <button className="mv-btn mv-btn-ghost" disabled={loading} onClick={mutate}>Refresh ledger</button>
    </div>
    {error ? <p>Ledger unavailable.</p> : loading ? <p>Loading…</p> : <>
      <p className="text-xs">{data?.total_entries ?? 0} events · Latest 25 · Select to inspect</p>
      <div className="overflow-y-auto" style={{maxHeight:210}}>
        {data?.entries?.map(e=><button key={e.id} className="block w-full text-left text-xs py-2 border-b" onClick={()=>select(e)}>
          {e.tag} · {e.hash?.slice(0,8)} · {new Date(e.timestamp).toLocaleString()}
        </button>)}
      </div>
    </>}
    {entry && <Modal title="Audit entry" icon={ShieldCheck} onClose={()=>select(null)}>
      <p>{entry.tag} · {new Date(entry.timestamp).toLocaleString()}</p>
      <p className="break-all">Event ID · {entry.id}</p>
      <p className="break-all">Hash · {entry.hash}</p>
      <p>This view shows stored metadata. It does not independently verify the chain.</p>
      <button className="mv-btn mv-btn-ghost" onClick={()=>select(null)}>Close entry</button>
    </Modal>}
  </Card>;
};

const SignatureModal = ({ onClose, onConfirm }) => {
  const [signed, setSigned] = useState("");
  return (
    <Modal title="Digital Signature Approval" icon={FileSignature} onClose={onClose}>
      <p className="text-sm mb-3" style={{ color: "var(--text-dim)" }}>
        Type your name to confirm this demo prescription. The local server signs the prescription after validation.
      </p>
      <input className="mv-input mv-focusable mb-3 italic" placeholder="Type your full name to sign" value={signed} onChange={(e) => setSigned(e.target.value)} style={{ fontFamily: "cursive", fontSize: 16 }} />
      <div className="flex gap-2 justify-end">
        <button className="mv-btn mv-btn-ghost" onClick={onClose}>Cancel</button>
        <button disabled={!signed} className="mv-btn mv-btn-primary" style={{ opacity: signed ? 1 : 0.5 }} onClick={() => { onConfirm(signed); onClose(); }}>
          <Check size={14} /> Confirm & Sign
        </button>
      </div>
    </Modal>
  );
};

const AccessDurationModal = ({ onClose, onConfirm, requester }) => {
  const [opt, setOpt] = useState("2h");
  const [custom, setCustom] = useState("");
  const options = [
    { id: "30m", label: "30 Minutes", icon: Clock },
    { id: "2h", label: "2 Hours", icon: Clock },
    { id: "24h", label: "24 Hours", icon: Clock },
    { id: "custom", label: "Custom Duration", icon: TimerReset },
  ];
  return (
    <Modal title={`Grant Access — ${requester}`} icon={Unlock} onClose={onClose}>
      <div className="grid grid-cols-2 gap-2 mb-3">
        {options.map((o) => (
          <button key={o.id} onClick={() => setOpt(o.id)}
            className="mv-glass mv-glass-hover p-3 rounded-xl text-left text-sm flex items-center gap-2"
            style={{ borderColor: opt === o.id ? "var(--teal)" : "var(--border)", fontWeight: opt === o.id ? 700 : 500 }}>
            <o.icon size={15} /> {o.label}
          </button>
        ))}
      </div>
      {opt === "custom" && (
        <input className="mv-input mv-focusable mb-3" placeholder="e.g. 6 hours, 3 days" value={custom} onChange={(e) => setCustom(e.target.value)} />
      )}
      <div className="mv-chip teal mb-4"><ShieldCheck size={11} /> Access auto-revokes when window expires</div>
      <div className="flex gap-2 justify-end">
        <button className="mv-btn mv-btn-ghost" onClick={onClose}>Cancel</button>
        <button className="mv-btn mv-btn-primary" onClick={() => { onConfirm(opt === "custom" ? custom || "Custom" : options.find(o => o.id === opt).label); onClose(); }}>
          <ShieldCheck size={14} /> Approve Access
        </button>
      </div>
    </Modal>
  );
};

const UploadModal = ({ onClose }) => {
  const [cat, setCat] = useState("Prescriptions");
  return (
    <Modal title="Upload to Health Vault" icon={Upload} onClose={onClose}>
      <label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>RECORD CATEGORY</label>
      <select className="mv-input mv-focusable mt-1 mb-3" value={cat} onChange={(e) => setCat(e.target.value)}>
        {["Prescriptions", "Lab Reports", "MRI", "CT_SCAN", "XRAY", "PDF_REPORT", "LAB_SUMMARY", "Allergies", "Medication History", "Emergency Data"].map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
      <div className="mv-glass rounded-xl p-6 text-center mb-3" style={{ borderStyle: "dashed" }}>
        <Upload size={22} className="mx-auto mb-2" style={{ color: "var(--teal-deep)" }} />
        <p className="text-sm">Drag & drop file or click to browse</p>
        <p className="text-xs mt-1" style={{ color: "var(--text-faint)" }}>PDF, JPG, PNG, DICOM — encrypted on upload</p>
      </div>
      <div className="flex gap-2 justify-end">
        <button className="mv-btn mv-btn-ghost" onClick={onClose}>Cancel</button>
        <button className="mv-btn mv-btn-primary" onClick={onClose}><Lock size={14} /> Encrypt & Upload</button>
      </div>
    </Modal>
  );
};

const UploadPrescriptionModal = ({ onClose, onSaved, currentUser }) => {
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [prescriptionNote, setPrescriptionNote] = useState("");
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
      if (!validTypes.includes(file.type)) {
        alert('Please upload a valid image (JPG, PNG) or PDF file');
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      alert('Please select a file to upload');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('patient_id', currentUser.user_id);
      formData.append('note', prescriptionNote || 'Old prescription upload');
      formData.append('category', 'PRESCRIPTION');

      await api.post('/vault/upload-document', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      onSaved();
      onClose();
    } catch (error) {
      console.error('Upload failed:', error);
      const errorMsg = error.response?.data?.detail || error.message || 'Unknown error';
      alert(`❌ Failed to upload prescription: ${errorMsg}\n\nPlease check the console for more details.`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal title="Upload Old Prescription" icon={Pill} onClose={onClose}>
      <div className="space-y-4">
        <div className="mv-chip teal mb-3">
          <Lock size={11} /> Files are encrypted with AES-256-GCM before storage
        </div>

        <div>
          <label className="text-xs font-semibold mb-2 block" style={{ color: "var(--text-faint)" }}>
            PRESCRIPTION NOTES (Optional)
          </label>
          <input
            type="text"
            className="mv-input mv-focusable"
            placeholder="e.g., Doctor's name, date, or prescription details"
            value={prescriptionNote}
            onChange={(e) => setPrescriptionNote(e.target.value)}
          />
        </div>

        <div>
          <label className="text-xs font-semibold mb-2 block" style={{ color: "var(--text-faint)" }}>
            UPLOAD FILE
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,application/pdf"
            onChange={handleFileSelect}
            className="hidden"
          />
          <div
            className="mv-glass rounded-xl p-6 text-center cursor-pointer hover:border-[var(--teal)] transition-colors"
            style={{ borderStyle: "dashed", borderWidth: "2px", borderColor: "var(--border)" }}
            onClick={() => fileInputRef.current?.click()}
          >
            {selectedFile ? (
              <div className="flex items-center justify-center gap-3">
                <FileText size={24} style={{ color: "var(--teal-deep)" }} />
                <div className="text-left">
                  <p className="text-sm font-semibold">{selectedFile.name}</p>
                  <p className="text-xs" style={{ color: "var(--text-faint)" }}>
                    {(selectedFile.size / 1024).toFixed(2)} KB
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFile(null);
                  }}
                  className="ml-auto"
                >
                  <X size={16} style={{ color: "var(--text-dim)" }} />
                </button>
              </div>
            ) : (
              <>
                <Upload size={32} className="mx-auto mb-2" style={{ color: "var(--teal-deep)" }} />
                <p className="text-sm font-semibold">Click to upload prescription</p>
                <p className="text-xs mt-1" style={{ color: "var(--text-faint)" }}>
                  Supported: JPG, PNG, PDF (Max 5MB)
                </p>
              </>
            )}
          </div>
        </div>

        <div className="flex gap-2 justify-end mt-4">
          <button className="mv-btn mv-btn-ghost" onClick={onClose} disabled={uploading}>
            Cancel
          </button>
          <button
            className="mv-btn mv-btn-primary flex items-center gap-2"
            onClick={handleUpload}
            disabled={uploading || !selectedFile}
          >
            {uploading ? (
              <>
                <div className="animate-spin"><Upload size={14} /></div>
                Uploading...
              </>
            ) : (
              <>
                <Lock size={14} />
                Encrypt & Upload
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

const BreakGlassModal = ({ onClose, onConfirm }) => {
  const [reason, setReason] = useState("");
  return (
    <Modal title="Break-Glass Emergency Access" icon={Siren} onClose={onClose}>
      <div className="mv-chip red mb-3"><AlertOctagon size={12} /> This action is permanently logged and audited</div>
      <p className="text-sm mb-3" style={{ color: "var(--text-dim)" }}>
        Activating emergency mode grants immediate read access to critical patient data, bypassing standard consent flow. Provide a justification below.
      </p>
      <textarea className="mv-input mv-focusable mb-3" rows={3} placeholder="Justification for emergency access (required)" value={reason} onChange={(e) => setReason(e.target.value)} />
      <div className="flex gap-2 justify-end">
        <button className="mv-btn mv-btn-ghost" onClick={onClose}>Cancel</button>
        <button disabled={!reason} style={{ opacity: reason ? 1 : 0.5 }} className="mv-btn mv-btn-danger" onClick={() => { onConfirm(reason); onClose(); }}>
          <Siren size={14} /> Activate Emergency Access
        </button>
      </div>
    </Modal>
  );
};

const PreviewModal = ({ file, onClose }) => (
  <Modal title={file?.name || "Document Preview"} icon={Eye} onClose={onClose} wide>
    <div className="mv-glass rounded-xl flex items-center justify-center mb-3" style={{ height: 280, background: "var(--bg-2)" }}>
      <div className="text-center">
        <FileText size={36} className="mx-auto mb-2" style={{ color: "var(--text-faint)" }} />
        <p className="text-sm" style={{ color: "var(--text-dim)" }}>Encrypted preview unlocked for this session</p>
      </div>
    </div>
    <div className="flex items-center justify-between text-xs" style={{ color: "var(--text-faint)" }}>
      <span className="mv-font-mono">SHA-256: 9f3a…e21c44</span>
      <EncBadge />
    </div>
  </Modal>
);

/* ---------------------------------------------------------------------- */
/* PATIENT VIEWS                                                          */
/* ---------------------------------------------------------------------- */

const PatientOverview = ({ go, currentUser }) => {
  const pid = currentUser?.user_id;
  const { data: rxRaw, loading: rxLoading } = useApi(() => vaultService.getPrescriptions(pid), [pid]);
  const { data: consentRaw } = useApi(() => consentService.getMyConsents(), [pid]);
  const { data: alertRaw } = useApi(() => fraudService.getAlerts(pid), [pid]);
  const { data: timelineRaw } = useApi(() => consentService.getTimeline(), [pid]);
  const { data: appointmentData } = useApi(() => appointmentService.getUpcomingAppointments(7), [pid]);
  const { data: appointmentStats } = useApi(() => appointmentService.getAppointmentStats(), [pid]);

  const activeRx = (rxRaw || []).filter(r => r.status === "ACTIVE");
  const pendingConsents = (consentRaw?.consents || []).filter(c => c.status === "PENDING");
  const alerts = alertRaw?.alerts || [];
  const events = (timelineRaw?.events || []).slice(0, 3);
  const upcomingAppointments = (appointmentData?.appointments || []).slice(0, 3);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-2 flex items-center gap-5 flex-wrap">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, var(--teal), var(--blue))" }}>
            <CircleUser size={32} color="#fff" />
          </div>
          <div className="flex-1 min-w-[180px]">
            <h3 className="mv-font-display text-xl font-bold">Welcome back, {currentUser?.full_name?.split(" ")[0] || "User"}</h3>
            <p className="text-sm" style={{ color: "var(--text-dim)" }}>{currentUser?.email} · {currentUser?.role}</p>
            <div className="flex gap-2 mt-2 flex-wrap">
              <Pill_ tone="teal"><ShieldCheck size={11} /> Vault Secured</Pill_>
              <Pill_ tone="blue"><BadgeCheck size={11} /> Identity Verified</Pill_>
            </div>
          </div>
          <button className="mv-btn mv-btn-primary" onClick={() => go("vault")}><FolderLock size={14} /> Open Vault</button>
        </Card>
        <Card>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase" style={{ color: "var(--text-faint)" }}>Security Score</span>
            <ShieldCheck size={15} style={{ color: "var(--green)" }} />
          </div>
          <div className="mv-font-display text-3xl font-bold">96<span className="text-base" style={{ color: "var(--text-faint)" }}>/100</span></div>
          <div className="mv-progress-track mt-3"><div className="mv-progress-fill" style={{ width: "96%" }} /></div>
          <p className="text-xs mt-2" style={{ color: "var(--text-dim)" }}>MFA active · No weak access grants</p>
        </Card>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={FileText} label="Active Prescriptions" value={rxLoading ? "…" : activeRx.length} tone="teal" />
        <StatCard icon={CalendarClock} label="Upcoming Appointments" value={appointmentStats?.upcoming_this_week ?? "…"} sub="This week" tone="blue" />
        <StatCard icon={Inbox} label="Pending Requests" value={pendingConsents?.length ?? "-"} sub={pendingConsents.length > 0 ? "Action required" : "All reviewed"} tone={pendingConsents.length > 0 ? "amber" : "green"} />
        <StatCard icon={ShieldAlert} label="Fraud Alerts" value={alerts.length} sub={`${alerts.filter(a => a.severity === "SEVERE").length} high severity`} tone="red" />
      </div>

      {pendingConsents.length > 0 && (
        <Card className="border border-amber-500/40 bg-amber-500/10 p-4 rounded-2xl space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-500">
                <Inbox size={20} />
              </div>
              <div>
                <h4 className="font-semibold text-sm">
                  Incoming Doctor & Provider Access Requests ({pendingConsents.length})
                </h4>
                <p className="text-xs" style={{ color: "var(--text-dim)" }}>
                  Healthcare providers have requested permission to view your medical records.
                </p>
              </div>
            </div>
            <button className="mv-btn mv-btn-primary text-xs" onClick={() => go("access-requests")}>
              Review in Access Requests <ChevronRight size={13} />
            </button>
          </div>
          <div className="space-y-2 pt-1">
            {pendingConsents.map(r => (
              <div key={r.consent_id} className="flex items-center justify-between p-3 rounded-xl mv-glass text-xs flex-wrap gap-2">
                <div className="flex items-center gap-2.5">
                  <UserCog size={16} className="text-blue-500" />
                  <div>
                    <span className="font-semibold text-sm">{r.grantee_name || r.grantee_type}</span>{" "}
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 ml-1">{r.grantee_type}</span>
                    <p className="text-xs mt-0.5" style={{ color: "var(--text-dim)" }}>
                      Requests <span className="font-semibold text-white/90">{r.permission}</span> access to your <span className="font-semibold text-teal-400">{r.resource_type}</span>
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="mv-btn mv-btn-danger text-xs py-1.5 px-3" onClick={async () => {
                    await consentService.rejectConsent(r.consent_id);
                    window.location.reload();
                  }}>
                    <X size={12} /> Reject
                  </button>
                  <button className="mv-btn mv-btn-primary text-xs py-1.5 px-3" onClick={async () => {
                    await consentService.approveConsent(r.consent_id);
                    window.location.reload();
                  }}>
                    <Check size={12} /> Approve
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold text-sm">Upcoming Appointments</span>
            <button className="text-xs font-semibold" style={{ color: "var(--teal-deep)" }} onClick={() => go("appointments")}>View all</button>
          </div>
          <div className="space-y-2.5">
            {upcomingAppointments.length === 0 && <p className="text-sm text-gray-400">No upcoming appointments.</p>}
            {upcomingAppointments.map((apt, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <div className="mv-glass p-2 rounded-lg"><CalendarClock size={13} style={{ color: "var(--blue)" }} /></div>
                <div className="flex-1">
                  <span className="font-medium">{apt.title || "Appointment"}</span>{" "}
                  <span style={{ color: "var(--text-dim)" }}>with {apt.doctor_name}</span>
                </div>
                <span className="text-xs" style={{ color: "var(--text-faint)" }}>{new Date(apt.scheduled_datetime).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </Card>
        <TrustLedger />
      </div>
    </div>
  );
};

const VaultView = ({ currentUser }) => {
  const pid = currentUser?.user_id;
  const [filter, setFilter] = useState("All");
  const [showUpload, setShowUpload] = useState(false);
  const { data: rxData, loading: rxL } = useApi(() => vaultService.getPrescriptions(pid), [pid]);
  const { data: allergyData, loading: aL } = useApi(() => vaultService.getAllergies(pid), [pid]);
  const { data: vacData, loading: vL } = useApi(() => vaultService.getVaccinations(pid), [pid]);
  const { data: docs, loading: docsLoading, mutate: reloadDocs, error: docsError } = useApi(
    () => api.get('/vault/documents').then(response => response.data), [pid]
  );
  const downloadDocument = async record => {
    try {
      const response = await api.get('/vault/documents/' + record.id + '/download', { responseType: 'blob' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(response.data);
      link.download = record.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      alert('Could not download this document.');
    }
  };
  const loading = rxL || aL || vL || docsLoading;
  const allRecords = [
    ...(docs || []).filter(d => d.category === 'PRESCRIPTION').map(d => ({
      id: d.document_id, cat: 'Prescriptions', name: d.filename, available: d.available,
      date: 'Uploaded ' + new Date(d.uploaded_at).toLocaleDateString()
    })),
    ...(rxData || []).map(r => ({ id: r.prescription_id, cat: "Prescriptions", name: `Rx: ${r.items?.[0]?.medicine_name || "Prescription"}`, date: new Date(r.created_at).toLocaleDateString() })),
    ...(allergyData || []).map(a => ({ id: a.allergy_id, cat: "Allergies", name: `Allergy: ${a.allergen}`, date: "On record" })),
    ...(vacData || []).map(v => ({ id: v.vaccination_id, cat: "Vaccinations", name: v.vaccine_name, date: v.date_administered ? new Date(v.date_administered).toLocaleDateString() : "—" })),
  ];
  const cats = ["All", "Prescriptions", "Allergies", "Vaccinations"];
  const filtered = filter === "All" ? allRecords : allRecords.filter(r => r.cat === filter);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionHeader icon={FolderLock} title="Digital Health Vault" desc="All your encrypted health records" />
        <button
          onClick={() => setShowUpload(true)}
          className="mv-btn mv-btn-primary flex items-center gap-2"
          title="Upload Old Prescription"
        >
          <Upload size={16} />
          <Pill size={16} />
          <span className="hidden sm:inline">Upload Prescription</span>
        </button>
      </div>
      <div className="flex gap-2 flex-wrap">
        {cats.map(c => (
          <button key={c} onClick={() => setFilter(c)} className="mv-chip" style={{
            background: filter === c ? "linear-gradient(135deg, var(--teal-glow), var(--blue-glow))" : "var(--panel)",
            color: filter === c ? "var(--teal-deep)" : "var(--text-dim)", border: "1px solid var(--border)",
          }}>{c}</button>
        ))}
      </div>
      {loading ? <Card><p className="text-center py-8 text-gray-400">Decrypting vault…</p></Card> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.length === 0 && <p className="text-sm text-gray-400 col-span-3 text-center py-8">No records in this category.</p>}
          {filtered.map(f => (
            <Card key={f.id} className="mv-glass-hover">
              <div className="flex items-start justify-between">
                <div className="mv-glass p-2.5 rounded-xl" style={{ color: "var(--teal-deep)" }}><CatIcon cat={f.cat} /></div>
                <EncBadge />
              </div>
              <h4 className="font-semibold text-sm mt-3 truncate">{f.name}</h4>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-faint)" }}>{f.cat}</p>
              <p className="text-xs mt-2" style={{ color: "var(--text-dim)" }}>{f.date}</p>
              {f.available === true && <button className="mv-btn mv-btn-primary" onClick={() => downloadDocument(f)}>Download</button>}
              {f.available === false && <p>Original file missing. Please upload again.</p>}
            </Card>
          ))}
        </div>
      )}
      {docsError && <p role="alert">Uploaded files could not be loaded.</p>}
      {showUpload && <UploadPrescriptionModal onSaved={() => { setFilter("Prescriptions"); reloadDocs(); }} onClose={() => setShowUpload(false)} currentUser={currentUser} />}
    </div>
  );
};

const PrescriptionQRModal = ({ rxid, onClose }) => {
  const url = "/vault/prescriptions/" + rxid + "/qr";
  const { data, error } = useApi(async () => {
    const image = await api.get(url, { responseType: "blob" });
    const text = await api.get(url, { params: { as_text: true } });
    return { image: URL.createObjectURL(image.data), payload: text.data };
  }, [rxid]);
  useEffect(() => () => { if (data) URL.revokeObjectURL(data.image); }, [data]);
  return <Modal title="Prescription QR" icon={QrCode} onClose={onClose}>
    {error ? <p>Signed QR unavailable.</p> : !data ? <p>Loading...</p> : <>
      <img src={data.image} className="w-full" alt="Signed prescription QR" />
      <label>Signed payload for the demo pharmacist
        <textarea className="mv-input" readOnly value={data.payload} onFocus={e => e.target.select()} />
      </label>
    </>}
  </Modal>;
};

const PrescriptionsView = ({ currentUser }) => {
  const [qr, setQr] = useState(null);
  const { data, loading } = useApi(() => vaultService.getPrescriptions(currentUser?.user_id), [currentUser?.user_id]);
  const prescriptions = data || [];
  return (
    <div className="space-y-4">
      <SectionHeader icon={FileText} title="Prescription History" desc="All prescriptions issued under your CryptCare record" />
      <Card>
        <table className="mv-table">
          <thead><tr><th>Medications</th><th>Issued</th><th>Status</th><th>QR</th></tr></thead>
          <tbody>
            {loading && <Loading />}
            {!loading && prescriptions.length === 0 && <Empty msg="No prescriptions found." />}
            {prescriptions.map(p => (
              <tr key={p.prescription_id}>
                <td>{(p.items || []).map(i => <div key={i.item_id} className="text-sm">{i.medicine_name} {i.dosage}</div>)}</td>
                <td className="text-xs">{new Date(p.created_at).toLocaleDateString()}</td>
                <td><Pill_ tone={p.status === "ACTIVE" ? "teal" : p.status === "DISPENSED" ? "green" : "blue"}>{p.status}</Pill_></td>
                <td><button className="mv-btn mv-btn-ghost py-1 px-2" onClick={() => setQr(p.prescription_id)}><QrCode size={14} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      {qr && <PrescriptionQRModal rxid={qr} onClose={() => setQr(null)} />}
    </div>
  );
};

const MedicationsView = ({ currentUser }) => {
  const { data, loading, error } = useApi(() => vaultService.getPrescriptions(currentUser.user_id), [currentUser.user_id]);
  const medicationHistory = (data || []).flatMap(rx => (rx.items || []).map(item => ({
    name: item.medicine_name, purpose: item.dosage || "-", started: new Date(rx.created_at).toLocaleDateString(), status: rx.status
  })));
  return (
  <div className="space-y-4">
    <SectionHeader icon={Pill} title="Medication History" desc="Full medication timeline across providers" />
    <Card>
      <table className="mv-table">
        <thead><tr><th>Medication</th><th>Dosage</th><th>Prescribed</th><th>Status</th></tr></thead>
        <tbody>
          {loading ? <Loading /> : error ? <Empty msg="Could not load prescriptions" /> : !medicationHistory.length ? <Empty /> : null}
          {medicationHistory.map((m, i) => (
            <tr key={i}><td className="font-medium">{m.name}</td><td>{m.purpose}</td><td>{m.started}</td>
              <td><Pill_ tone={m.status === "Ongoing" ? "teal" : m.status === "Completed" ? "blue" : "amber"}>{m.status}</Pill_></td></tr>
          ))}
        </tbody>
      </table>
    </Card>
  </div>
  );
};

const AllergiesView = ({ currentUser }) => {
  const { data, loading, mutate } = useApi(() => vaultService.getAllergies(currentUser?.user_id), [currentUser?.user_id]);
  const records = data || [];

  const [showAdd, setShowAdd] = useState(false);
  const [allergen, setAllergen] = useState("");
  const [severity, setSeverity] = useState("Mild");
  const [submitting, setSubmitting] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await vaultService.addAllergy({ patient_id: currentUser.user_id, allergen, severity: severity.toUpperCase() });
      await mutate();
      setShowAdd(false);
      setAllergen("");
      setSeverity("Mild");
    } catch (err) {
      console.error(err);
      alert("Failed to add allergy");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionHeader icon={AlertTriangle} title="Allergy Records" desc="Documented allergens and reaction severity" />
        <button className="mv-btn mv-btn-primary text-xs py-1.5 px-3" onClick={() => setShowAdd(!showAdd)}>
          {showAdd ? "Cancel" : "+ Add Allergy"}
        </button>
      </div>

      {showAdd && (
        <Card className="mb-4">
          <form onSubmit={handleAdd} className="space-y-3">
            <h4 className="font-semibold text-sm">Add New Allergy</h4>
            <div className="grid grid-cols-2 gap-3">
              <input className="mv-input" placeholder="Allergen (e.g. Penicillin)" value={allergen} onChange={e => setAllergen(e.target.value)} required />
              <select className="mv-input" value={severity} onChange={e => setSeverity(e.target.value)}>
                <option>Mild</option><option>Moderate</option><option>Severe</option>
              </select>
            </div>
            <button type="submit" className="mv-btn mv-btn-primary w-full" disabled={submitting || !allergen}>
              {submitting ? "Saving..." : "Save Record"}
            </button>
          </form>
        </Card>
      )}

      {loading ? <Card><p className="text-center py-8 text-gray-400">Loading.</p></Card> : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {records.length === 0 && <p className="text-gray-400 text-sm">No allergy records found.</p>}
          {records.map(a => (
            <Card key={a.allergy_id}>
              <div className="flex items-center justify-between">
                <span className="font-semibold">{a.allergen}</span>
                <Pill_ tone={RiskTone(a.severity)}>{a.severity}</Pill_>
              </div>
              <p className="text-xs mt-2" style={{ color: "var(--text-faint)" }}>Severity: {a.severity}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

const LabsView = ({currentUser}) => {
  const [test, setTest] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  async function orderTest(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const row = await labService.createRequest({patient_id:currentUser.user_id, test_name:test.trim()});
      setNotice("Requested " + row.test_name + ". Share this demo patient ID with the technician and approve their request under Access Requests: " + row.patient_id);
      setTest("");
    } catch { setNotice("Could not confirm the request. Check the test name and connection."); }
    finally { setBusy(false); }
  }
  const { data: reports, loading, error } = useApi(() => api.get('/lab/reports').then(res => res.data), []);
  const [details, setDetails] = useState({});
  const [opening, setOpening] = useState(null);

  const openReport = async (id) => {
    setOpening(id);
    try {
      const report = await labService.getReport(id);
      setDetails(prev => ({ ...prev, [id]: report.summary || "No summary supplied." }));
    } catch {
      alert("Could not open this lab report. Please try again.");
    } finally {
      setOpening(null);
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader icon={FlaskConical} title="Laboratory Reports" desc="Results uploaded by your lab" />
      <Card><form onSubmit={orderTest} className="space-y-2">
        <label>New demo test<input className="mv-input" required maxLength={200} value={test} onChange={e=>setTest(e.target.value)} /></label>
        <button className="mv-btn mv-btn-primary" disabled={busy || !test.trim()}>Request test</button>
        <p role="status" className="break-all">{notice}</p>
      </form></Card>
      <Card>
        <table className="mv-table">
          <thead><tr><th>Test</th><th>Summary</th><th>Uploaded</th><th>Type</th></tr></thead>
          <tbody>
            {loading && <Loading />}
            {error && <tr><td colSpan={4}>Could not load lab reports.</td></tr>}
            {!loading && !error && !reports?.length && <Empty msg="No lab reports found." />}
            {reports?.map(r => (
              <tr key={r.report_id}>
                <td className="font-medium">{r.test_name}</td>
                <td>{details[r.report_id] ?? (
                  <button className="mv-btn text-xs" onClick={() => openReport(r.report_id)} disabled={opening !== null}>
                    {opening === r.report_id ? "Opening..." : "View summary"}
                  </button>
                )}</td>
                <td>{new Date(r.uploaded_at).toLocaleDateString()}</td>
                <td><Pill_ tone="teal">{r.document_type}</Pill_></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

const EmergencyInfoView = ({ currentUser }) => {
  const [bg, setBg] = useState(false);
  const [active, setActive] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [contactName, setContactName] = useState(currentUser?.patient_profile?.emergency_contact_name || "");
  const [contactPhone, setContactPhone] = useState(currentUser?.patient_profile?.emergency_contact_phone || "");
  const [bloodGroup, setBloodGroup] = useState(currentUser?.patient_profile?.blood_group || "");

  const saveContactInfo = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.put('/emergency/contact', {
        emergency_contact_name: contactName,
        emergency_contact_phone: contactPhone,
        blood_group: bloodGroup,
      });
      alert("Emergency contact information saved successfully!");
      setEditMode(false);
    } catch (err) {
      console.error(err);
      alert("Error saving emergency info");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader icon={Siren} title="Emergency Information" desc="Critical data visible to first responders"
        action={<button className={`mv-btn ${active ? "mv-btn-danger" : "mv-btn-primary"}`} onClick={() => setBg(true)}>
          <Siren size={14} /> {active ? "Emergency Mode Active" : "Activate Emergency Mode"}
        </button>} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard icon={CircleUser} label="Patient" value={currentUser?.full_name || "-"} tone="teal" />
        <StatCard icon={ShieldCheck} label="Account Status" value={currentUser?.status || "ACTIVE"} tone="green" />
        <StatCard icon={Siren} label="Emergency Access" value={active ? "ACTIVE" : "Off"} tone={active ? "red" : "blue"} />
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-semibold text-sm">Emergency Contact Details</h4>
          {!editMode && (
            <button className="mv-btn mv-btn-secondary text-xs py-1 px-3" onClick={() => setEditMode(true)}>
              Edit Details
            </button>
          )}
        </div>

        {editMode ? (
          <form onSubmit={saveContactInfo} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Contact Name</label>
                <input className="mv-input" value={contactName} onChange={e => setContactName(e.target.value)} placeholder="e.g. Jane Doe" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Contact Phone</label>
                <input className="mv-input" value={contactPhone} onChange={e => setContactPhone(e.target.value)} placeholder="e.g. 555-0198" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Blood Group</label>
                <input className="mv-input" value={bloodGroup} onChange={e => setBloodGroup(e.target.value)} placeholder="e.g. O+" />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="mv-btn mv-btn-primary text-sm py-1.5 px-4" disabled={submitting}>
                {submitting ? "Saving..." : "Save Changes"}
              </button>
              <button type="button" className="mv-btn mv-btn-secondary text-sm py-1.5 px-4" onClick={() => setEditMode(false)} disabled={submitting}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-xs" style={{ color: "var(--text-faint)" }}>Contact Name</p>
              <p className="font-medium">{contactName || "Not set"}</p>
            </div>
            <div>
              <p className="text-xs" style={{ color: "var(--text-faint)" }}>Contact Phone</p>
              <p className="font-medium">{contactPhone || "Not set"}</p>
            </div>
            <div>
              <p className="text-xs" style={{ color: "var(--text-faint)" }}>Blood Group</p>
              <p className="font-medium">{bloodGroup || "Not set"}</p>
            </div>
          </div>
        )}
      </Card>

      {bg && <BreakGlassModal onClose={() => setBg(false)} onConfirm={() => setActive(true)} />}
    </div>
  );
};

const AIAssistantView = ({ currentUser }) => {
  const firstName = currentUser?.full_name?.split(" ")[0] || "there";
  const [messages, setMessages] = useState([
    { from: "ai", text: `Hello ${firstName}, I'm your AI Medical Assistant. This is a local AI demo for general health education. Please do not include any personal or medical record details.` },
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
  const [waiting, setWaiting] = useState(false);
  const send = async (question = input) => {
    if (waiting || !question.trim()) return;
    const userMessage = question;
    setMessages(m => [...m, { from: "user", text: userMessage }]);
    setInput("");

    const answer = tamilReference(userMessage);
    if (answer) {
      setMessages(m => [...m, { from: "ai", source: "reference", text: answer }]);
      return;
    }
    setWaiting(true);
    // Add loading indicator
    setMessages(m => [...m, { from: "ai", text: "..." }]);

    try {
      const { data } = await api.post('/ai/chat', { message: userMessage });

      // Replace loading indicator with actual response
      setMessages(m => {
        const newM = [...m];
        newM[newM.length - 1] = { from: "ai", text: data.reply, source: data.source };
        return newM;
      });
    } catch (err) {
      console.error(err);
      setMessages(m => {
        const newM = [...m];
        newM[newM.length - 1] = { from: "ai", text: "Sorry, I am currently unable to process your request." };
        return newM;
      });
    } finally {
      setWaiting(false);
    }
  };
  return (
    <div className="space-y-4">
      <SectionHeader icon={Bot} title="AI Medical Assistant" desc="NVIDIA Nemotron local demo · English only · general education only" />
      <details className="mb-3">
        <summary className="cursor-pointer">Tamil FAQ · Prewritten answers</summary>
        <div className="flex flex-wrap gap-2 mt-2" lang="ta">
          {tamilTopics.map(topic => <button key={topic.question} className="mv-btn mv-btn-ghost"
            disabled={waiting} onClick={() => send(topic.question)}>{topic.question}</button>)}
        </div>
      </details>
      <Card className="flex flex-col" style={{ height: 480 }}>
        <div className="flex-1 overflow-y-auto mv-scroll space-y-3 pr-1">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
              <div className="px-4 py-2.5 rounded-2xl text-sm max-w-[75%]" style={{
                background: m.from === "user" ? "linear-gradient(135deg, var(--teal), var(--blue))" : "var(--panel)",
                color: m.from === "user" ? "#fff" : "var(--text)", border: m.from === "ai" ? "1px solid var(--border)" : "none",
              }}>
                {m.source === "reference" && <span className="block text-xs mb-1">Tamil FAQ · Prewritten answer</span>}
                {m.source === "local_model" && <span className="block text-xs opacity-70 mb-1">NVIDIA Nemotron · Local AI</span>}
                {m.source === "unavailable" && <span className="block text-xs opacity-70 mb-1">Local AI offline</span>}
                {m.text}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <div className="flex gap-2 mt-3">
          <input className="mv-input mv-focusable" placeholder="Ask a general health education question…" maxLength={2000} value={input}
            onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} />
          <button className="mv-btn mv-btn-primary" disabled={waiting} onClick={() => send()}><Send size={14} /></button>
        </div>
      </Card>
      <div className="mv-chip amber"><AlertTriangle size={11} /> AI guidance is informational only and does not replace professional medical advice.</div>
    </div>
  );
};

const AccessRequestsView = ({ currentUser }) => {
  const { data, loading } = useApi(() => consentService.getMyConsents(), [currentUser?.user_id]);
  const pending = (data?.consents || []).filter(c => c.status === "PENDING");
  const [actioned, setActioned] = useState({});
  const handle = async (id, action) => {
    try {
      if (action === "approve") await consentService.approveConsent(id);
      else await consentService.rejectConsent(id);
      setActioned(a => ({ ...a, [id]: action }));
    } catch (e) { alert(e?.response?.data?.detail || "Action failed"); }
  };
  return (
    <div className="space-y-4">
      <SectionHeader icon={Inbox} title="Access Requests" desc="Incoming consent requests from providers" />
      {loading && <Card><p className="text-center py-8 text-gray-400">Loading…</p></Card>}
      {!loading && pending.length === 0 && <Card><p className="text-center py-8 text-gray-400">No pending access requests.</p></Card>}
      <div className="space-y-3">
        {pending.map(r => (
          <Card key={r.consent_id} className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="mv-glass p-2.5 rounded-xl"><UserCog size={16} style={{ color: "var(--blue)" }} /></div>
              <div>
                <h4 className="font-semibold text-sm">{r.grantee_name || r.grantee_id} <span className="text-xs font-normal" style={{ color: "var(--text-faint)" }}>· {r.grantee_type}</span></h4>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-dim)" }}>{r.resource_type} · {r.permission}</p>
              </div>
            </div>
            {actioned[r.consent_id] ? (
              <Pill_ tone={actioned[r.consent_id] === "approve" ? "green" : "red"}>{actioned[r.consent_id] === "approve" ? "Approved" : "Rejected"}</Pill_>
            ) : (
              <div className="flex gap-2">
                <button className="mv-btn mv-btn-danger" onClick={() => handle(r.consent_id, "reject")}><X size={13} /> Reject</button>
                <button className="mv-btn mv-btn-primary" onClick={() => handle(r.consent_id, "approve")}><Check size={13} /> Approve</button>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
};

const AccessHistoryView = ({ currentUser }) => {
  const { data, loading } = useApi(() => consentService.getTimeline(), [currentUser?.user_id]);
  const events = data?.events || [];
  return (
    <div className="space-y-4">
      <SectionHeader icon={History} title="Access History Timeline" desc="Complete trail of who accessed your records, when, and why" />
      <Card>
        {loading && <p className="text-center py-8 text-gray-400">Loading...</p>}
        {!loading && events.length === 0 && <p className="text-center py-8 text-gray-400">No timeline events yet.</p>}
        <div className="space-y-0">
          {events.map((e, i) => (
            <div key={i} className="flex gap-4 pb-5 relative">
              {i < events.length - 1 && <div className="absolute left-[15px] top-8 bottom-0 w-px" style={{ background: "var(--border)" }} />}
              <div className="mv-glass p-2 rounded-full h-fit z-10"><Eye size={13} style={{ color: "var(--teal-deep)" }} /></div>
              <div className="flex-1">
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <span className="font-semibold text-sm">{e.actor_name || e.actor_id || "System"}</span>
                  <span className="text-xs" style={{ color: "var(--text-faint)" }}>{new Date(e.timestamp).toLocaleString()}</span>
                </div>
                <p className="text-sm mt-0.5" style={{ color: "var(--text-dim)" }}>{e.action}</p>
                {e.resource_type && <span className="mv-chip blue mt-1">{e.resource_type}</span>}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

const FraudAlertsView = ({ currentUser }) => {
  const pid = currentUser?.user_id;
  const { data, loading } = useApi(() => fraudService.getAlerts(pid), [pid]);
  const alerts = data?.alerts || [];
  const sevTone = s => s === "SEVERE" ? "red" : s === "MODERATE" ? "amber" : "green";
  return (
    <div className="space-y-4">
      <SectionHeader icon={ShieldAlert} title="Fraud Alerts" desc="Rule-based suspicious activity flags on your records" />
      {loading && <Card><p className="text-center py-8 text-gray-400">Loading...</p></Card>}
      {!loading && alerts.length === 0 && <Card><p className="text-center py-8 text-gray-400">No fraud alerts on your account.</p></Card>}
      <div className="space-y-3">
        {alerts.map(f => (
          <Card key={f.alert_id} className="flex items-start gap-3">
            <div className="mv-glass p-2.5 rounded-xl" style={{ color: f.severity === "SEVERE" ? "var(--red)" : "var(--amber)" }}><AlertOctagon size={17} /></div>
            <div className="flex-1">
              <div className="flex items-center justify-between flex-wrap gap-1">
                <h4 className="font-semibold text-sm">{f.category?.replace(/_/g, " ")}</h4>
                <span className="text-xs" style={{ color: "var(--text-faint)" }}>{new Date(f.detected_at).toLocaleString()}</span>
              </div>
              <p className="text-sm mt-1" style={{ color: "var(--text-dim)" }}>{f.description}</p>
              <div className="flex gap-2 mt-2">
                <Pill_ tone={sevTone(f.severity)}>{f.severity}</Pill_>
                <Pill_ tone={f.status === "OPEN" ? "red" : "green"}>{f.status}</Pill_>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

const ActiveConsentsView = ({ currentUser }) => {
  const { data, loading } = useApi(() => consentService.getMyConsents(), [currentUser?.user_id]);
  const consents = (data?.consents || []).filter(c => c.status === "ACTIVE");
  const [revoked, setRevoked] = useState({});
  const revoke = async (id) => {
    try {
      await consentService.revokeConsent(id);
      setRevoked(r => ({ ...r, [id]: true }));
    } catch (e) { alert(e?.response?.data?.detail || "Revoke failed"); }
  };
  return (
    <div className="space-y-4">
      <SectionHeader icon={ShieldCheck} title="Active Consents" desc="Manage entities currently holding access to your records" />
      {loading && <Card><p className="text-center py-8 text-gray-400">Loading...</p></Card>}
      {!loading && consents.length === 0 && <Card><p className="text-center py-8 text-gray-400">No active consents.</p></Card>}
      <div className="space-y-3">
        {consents.map(c => (
          <Card key={c.consent_id} className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="mv-glass p-2.5 rounded-xl"><ShieldCheck size={16} style={{ color: "var(--green)" }} /></div>
              <div>
                <h4 className="font-semibold text-sm">{c.grantee_name || c.grantee_id} <span className="text-xs font-normal" style={{ color: "var(--text-faint)" }}>· {c.grantee_type}</span></h4>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-dim)" }}>{c.resource_type} · Expires: {c.expires_at ? new Date(c.expires_at).toLocaleDateString() : "No expiry"}</p>
              </div>
            </div>
            {revoked[c.consent_id] ? (
              <span className="mv-chip red"><X size={11} /> Revoked</span>
            ) : (
              <button className="mv-btn mv-btn-danger" onClick={() => revoke(c.consent_id)}><ShieldX size={13} /> Revoke Access</button>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
};

const VaccinationsView = ({ currentUser }) => {
  const { data, loading, mutate } = useApi(() => vaultService.getVaccinations(currentUser?.user_id), [currentUser?.user_id]);
  const records = data || [];

  const [showAdd, setShowAdd] = useState(false);
  const [vaccineName, setVaccineName] = useState("");
  const [dateAdministered, setDateAdministered] = useState("");
  const [nextDueDate, setNextDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await vaultService.addVaccination({
        patient_id: currentUser.user_id,
        vaccine_name: vaccineName,
        date_administered: dateAdministered ? new Date(dateAdministered).toISOString() : null,
        next_due_date: nextDueDate ? new Date(nextDueDate).toISOString() : null
      });
      await mutate();
      setShowAdd(false);
      setVaccineName("");
      setDateAdministered("");
      setNextDueDate("");
    } catch (err) {
      console.error(err);
      alert("Failed to add vaccination");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionHeader icon={ShieldCheck} title="Vaccination Records" desc="Immunisation history and upcoming doses" />
        <button className="mv-btn mv-btn-primary text-xs py-1.5 px-3" onClick={() => setShowAdd(!showAdd)}>
          {showAdd ? "Cancel" : "+ Add Vaccination"}
        </button>
      </div>

      {showAdd && (
        <Card className="mb-4">
          <form onSubmit={handleAdd} className="space-y-3">
            <h4 className="font-semibold text-sm">Add New Vaccination</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input className="mv-input" placeholder="Vaccine Name (e.g. COVID-19)" value={vaccineName} onChange={e => setVaccineName(e.target.value)} required />
              <input type="date" className="mv-input" title="Date Administered" value={dateAdministered} onChange={e => setDateAdministered(e.target.value)} required />
              <input type="date" className="mv-input" title="Next Due Date (Optional)" value={nextDueDate} onChange={e => setNextDueDate(e.target.value)} />
            </div>
            <button type="submit" className="mv-btn mv-btn-primary w-full" disabled={submitting || !vaccineName || !dateAdministered}>
              {submitting ? "Saving..." : "Save Record"}
            </button>
          </form>
        </Card>
      )}

      <Card>
        <table className="mv-table">
          <thead><tr><th>Vaccine</th><th>Administered</th><th>Next Due</th></tr></thead>
          <tbody>
            {loading && <Loading />}
            {!loading && records.length === 0 && <Empty msg="No vaccination records found." />}
            {records.map(v => (
              <tr key={v.vaccination_id}>
                <td className="font-medium">{v.vaccine_name}</td>
                <td className="text-xs">{v.date_administered ? new Date(v.date_administered).toLocaleDateString() : "-"}</td>
                <td>{v.next_due_date ? <Pill_ tone="amber">{new Date(v.next_due_date).toLocaleDateString()}</Pill_> : <Pill_ tone="green">Complete</Pill_>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

const PatientClaimsView = ({ currentUser }) => {
  const {data, loading, error, mutate} = useApi(()=>insuranceService.getClaims(),[]);
  const {data:options, error:unavailable} = useApi(async()=>{
    const [providers,rx,reports]=await Promise.all([api.get("/insurance/providers"),vaultService.getPrescriptions(currentUser.user_id),api.get("/lab/reports")]);
    return {providers:providers.data, records:[
      ...rx.map(r=>["prescriptions",r.prescription_id,"Prescription"]),
      ...reports.data.map(r=>["lab_reports",r.report_id,r.test_name])
    ]};
  },[currentUser.user_id]);
  const [busy,setBusy]=useState(false);
  const [message,notify]=useState("");
  async function submit(e){
    e.preventDefault();
    const form=e.currentTarget, fields=new FormData(form);
    const [resource_type,resource_id]=fields.get("record").split(":");
    setBusy(true);
    try {
      await insuranceService.submitClaim({resource_type,resource_id,insurer_id:fields.get("provider"),amount:Number(fields.get("amount"))});
      form.reset(); notify("Claim submitted."); mutate();
    } catch {notify("Could not confirm submission. Check your claims before retrying.");}
    finally {setBusy(false);}
  }
  const claims = Array.isArray(data) ? data : [];
  const statusTone = s => s === "APPROVED" ? "green" : s === "REJECTED" ? "red" : "amber";
  return (
    <div className="space-y-4">
      <SectionHeader icon={FileText} title="My Insurance Claims" desc="Claims submitted to your insurer" />
      <Card>
        {unavailable ? <p>Could not load insurers or records.</p> : !options ? <p>Loading options…</p> :
        !options.providers.length ? <p>No verified insurers available.</p> : !options.records.length ? <p>A prescription or lab report is needed to file a claim.</p> :
        <form onSubmit={submit} className="space-y-3">
          <label>Insurer<select required name="provider" className="mv-input"><option value="">Choose insurer</option>
          {options.providers.map(x=><option key={x.id} value={x.id}>{x.name} · {x.id.slice(0,8)}</option>)}</select></label>
          <label>Record<select required name="record" className="mv-input"><option value="">Choose record</option>
          {options.records.map(([type,id,name])=><option key={id} value={type+":"+id}>{name} · {id.slice(0,8)}</option>)}</select></label>
          <label>Amount (₹)<input name="amount" type="number" required min="0.01" step="0.01" className="mv-input"/></label>
          <button className="mv-btn mv-btn-primary" disabled={busy}>Submit claim</button>
        </form>}
        <p role="status">{message}</p>
      </Card>
      {error && <p>Claims unavailable.</p>}
      <Card>
        <table className="mv-table">
          <thead><tr><th>Claim ID</th><th>Resource</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {loading && <Loading />}
            {!loading && !error && claims.length === 0 && <Empty msg="No insurance claims found." />}
            {claims.map(c => (
              <tr key={c.claim_id}>
                <td className="mv-font-mono text-xs">{c.claim_id.slice(0, 8)}...</td>
                <td className="text-xs">{c.resource_type}</td>
                <td className="font-medium">&#8377;{c.amount?.toLocaleString()}</td>
                <td><Pill_ tone={statusTone(c.status)}>{c.status}</Pill_></td>
                <td className="text-xs">{new Date(c.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

/* ---------------------------------------------------------------------- */
/* DOCTOR VIEWS                                                           */
/* ---------------------------------------------------------------------- */

const DoctorOverview = ({ go, currentUser }) => {
  const { data: stats } = useApi(() => appointmentService.getAppointmentStats(), []);
  const { data: consentData } = useApi(() => consentService.getMyRequests(), []);
  const pendingConsents = consentData?.consents?.filter(c => c.status === "PENDING");
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={CalendarClock} label="Scheduled appointments" value={stats?.scheduled ?? "-"} tone="teal" />
        <StatCard icon={Inbox} label="Pending Consents" value={pendingConsents?.length ?? "-"} tone="blue" />
        <StatCard icon={Sparkles} label="Safety Rules" value="Rule-based" tone="green" />
        <StatCard icon={ShieldCheck} label="Role" value={currentUser.role} tone="amber" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold text-sm">Quick Actions</span>
            <button className="text-xs font-semibold" style={{ color: "var(--teal-deep)" }} onClick={() => go("search")}>Search patient</button>
          </div>
          <div className="flex gap-3 flex-wrap">
            <button className="mv-btn mv-btn-primary" onClick={() => go("prescribe")}><FileSignature size={14} /> New Prescription</button>
            <button className="mv-btn mv-btn-ghost" onClick={() => go("search")}><Search size={14} /> Patient Search</button>
            <button className="mv-btn mv-btn-ghost" onClick={() => go("clinical-ai")}><Sparkles size={14} /> Prescription safety checks</button>
          </div>
          <p className="text-xs mt-4" style={{ color: "var(--text-dim)" }}>
            Logged in as <strong>{currentUser?.full_name}</strong> · {currentUser?.email}
          </p>
        </Card>
        <TrustLedger />
      </div>
    </div>
  );
};

const PatientSearchView = ({ currentUser }) => {
  const [patientId, setPatientId] = useState("");
  const [resourceType, setResourceType] = useState("prescriptions");
  const [permission, setPermission] = useState("READ");
  const { data: requests, mutate: refresh } = useApi(() => consentService.getMyRequests(), []);
  const [requesting, setRequesting] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const request = async () => {
    if (!patientId.trim()) return;
    setRequesting(true); setErr(""); setDone(false);
    try {
      await consentService.requestConsent({ patient_id: patientId.trim(), resource_type: resourceType, permission });
      refresh();
      setDone(true);
    } catch (e) { setErr(String(e.response?.data?.detail?.[0]?.msg || e.response?.data?.detail || "Request failed")); }
    finally { setRequesting(false); }
  };
  return (
    <div className="space-y-4">
      <SectionHeader icon={Search} title="Patient Search & Access Request" desc="Find a patient by Email or Patient ID and request consent to access their records" />
      <Card className="space-y-4">
        <div>
          <label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>PATIENT IDENTIFIER (EMAIL OR UUID)</label>
          <div className="flex gap-2 mt-1.5 flex-wrap sm:flex-nowrap">
            <input className="mv-input mv-focusable flex-1" placeholder="e.g. patient@example.com or patient UUID..." value={patientId} onChange={e => setPatientId(e.target.value)} />
            <select className="mv-input mv-focusable w-auto" value={resourceType} onChange={e => { setResourceType(e.target.value); setPermission("READ"); setDone(false); }}>
              <option value="blood_requests">Blood requests</option>
              <option value="prescriptions">Prescriptions</option>
              <option value="lab_reports">Lab Reports</option>
              <option value="vitals">Vital Signs</option>
            </select>
            <select aria-label="Permission" className="mv-input w-auto" value={permission}
              onChange={e => { setPermission(e.target.value); setDone(false); }}>
              <option value="READ">Read</option>
              <option value="WRITE">Write</option>
              <option value="BOTH">Read and write</option>
            </select>
            <button className="mv-btn mv-btn-primary whitespace-nowrap" onClick={request} disabled={requesting || !patientId.trim()}>
              <Inbox size={14} /> {requesting ? "Sending..." : "Request Consent"}
            </button>
          </div>
        </div>

        <p className="text-sm">Request prescription write access to issue a prescription, vitals read access to assign a nurse, or blood request write access to submit a request. Each requires patient approval.</p>
        <button type="button" className="mv-btn mv-btn-ghost" onClick={refresh}>Refresh consent status</button>
        {requests?.consents?.map(item => (
          <div key={item.consent_id} className="text-sm break-words">
            {item.resource_type} / {item.permission} / {item.status}
            <p>Patient ID <code>{item.patient_id}</code></p>
          </div>
        ))}
        {done && <div className="mv-chip green"><Check size={11} /> Consent request successfully dispatched to patient dashboard!</div>}
        {err && <div className="text-sm text-red-500 p-2 rounded-lg bg-red-500/10 border border-red-500/20">{err}</div>}
      </Card>
    </div>
  );
};

const CreatePrescriptionView = ({draft, saveDraft}) => {
  const [saved,setSaved]=useState(false);
  const [sig, setSig] = useState(false);
  const [signed, setSigned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [patientId, setPatientId] = useState(draft?.patientId ?? "");
  const [medication, setMedication] = useState(draft?.medication ?? "");
  const [dose, setDose] = useState(draft?.dose ?? "");
  const [dosageFreq, setDosageFreq] = useState(draft?.dosageFreq ?? "");
  const [duration, setDuration] = useState(draft?.duration ?? "");
  const [notes, setNotes] = useState(draft?.notes ?? "");
  const [diagnosis, setDiagnosis] = useState(draft?.diagnosis ?? "");

  useEffect(()=>{setSaved(false);setSigned(false)},[patientId,medication,dose,dosageFreq,duration,notes,diagnosis]);
  const handleSign = async () => {
    setSig(false);
    setSigned(false);
    setLoading(true);
    setError(null);
    try {
      const payload = {
        patient_id: patientId,
        diagnosis: diagnosis,
        notes: notes,
        items: [
          {
            medicine_name: medication,
            dosage: dose || null,
            frequency: dosageFreq,
            duration_days: duration ? Number(duration) : null
          }
        ]
      };
      await vaultService.createPrescription(payload);
      saveDraft(null); setSaved(false);
      setSigned(true);
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (typeof detail === "string" && (detail.includes("is not permitted") || detail.includes("Forbidden"))) {
        setError(`${detail}. Multi-tab session mismatch: another tab changed your active account. Please refresh this page or re-login as Doctor.`);
      } else {
        setError(typeof detail === "string" ? detail : detail?.message || detail?.[0]?.msg || "Could not issue prescription.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader icon={FileSignature} title="Create Prescription" desc="Draft and digitally sign a new prescription for the selected patient" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 space-y-3">
          <div className="grid grid-cols-1 gap-3">
            <div><label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>PATIENT ID</label><input className="mv-input mv-focusable mt-1" value={patientId} onChange={e => setPatientId(e.target.value)} placeholder="e.g. UUID of Patient" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>DIAGNOSIS</label><input className="mv-input mv-focusable mt-1" value={diagnosis} onChange={e => setDiagnosis(e.target.value)} /></div>
            <div><label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>MEDICATION</label><input className="mv-input mv-focusable mt-1" value={medication} onChange={e => setMedication(e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label>Dosage<input className="mv-input" value={dose} onChange={e => setDose(e.target.value)} /></label>
            <div><label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>DOSAGE FREQUENCY</label><input className="mv-input mv-focusable mt-1" value={dosageFreq} onChange={e => setDosageFreq(e.target.value)} /></div>
            <div><label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>DURATION (DAYS)</label><input className="mv-input mv-focusable mt-1" type="number" value={duration} onChange={e => setDuration(e.target.value)} /></div>
          </div>
          <div><label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>CLINICAL NOTES</label><textarea className="mv-input mv-focusable mt-1" rows={3} value={notes} onChange={e => setNotes(e.target.value)} /></div>

          {error && <div className="text-sm text-red-500 p-2 bg-red-50 dark:bg-red-900/20 rounded-lg mt-2">{error}</div>}

          <div className="flex justify-end gap-2 pt-2">
            <button className="mv-btn mv-btn-ghost" disabled={loading || signed} onClick={()=>{saveDraft({patientId,medication,dose,dosageFreq,duration,notes,diagnosis});setSaved(true)}}>Save Draft</button>
            {saved && <span role="status">Draft saved until refresh or sign out.</span>}
            <button className="mv-btn mv-btn-primary" disabled={loading || signed || !patientId.trim() || !medication.trim()} onClick={() => setSig(true)}>
              <FileSignature size={14} /> {loading ? "Signing..." : "Sign & Issue"}
            </button>
          </div>
          {signed && <div className="mv-chip green mt-2"><Check size={11} /> Prescription cryptographically signed and pushed to patient vault</div>}
        </Card>
        <Card>
          <h4 className="font-semibold text-sm mb-3 flex items-center gap-2"><Sparkles size={15} style={{ color: "var(--teal-deep)" }} /> AI Safety Check</h4>
          <div className="space-y-2">
            {drugInteractions.slice(0, 2).map((d, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span>{d.pair}</span><Pill_ tone={RiskTone(d.risk)}>{d.risk}</Pill_>
              </div>
            ))}
            <div className="text-xs mt-2" style={{ color: "var(--text-dim)" }}>Illustrative examples only. Actual safety checks run on the server when a prescription is submitted.</div>
          </div>
        </Card>
      </div>
      {sig && <SignatureModal onClose={() => setSig(false)} onConfirm={handleSign} />}
    </div>
  );
};

const ClinicalAIView = ({ go }) => (
  <Card>
    <SectionHeader icon={Sparkles} title="Prescription safety checks"
      desc="The demo checks for interactions, allergies and duplicates when you submit a prescription. Standalone AI analysis is unavailable." />
    <button className="mv-btn mv-btn-primary" onClick={() => go("prescribe")}>Create prescription</button>
  </Card>
);

const PatientHistoryView = ({ currentUser }) => {
  const [patientId, setPatientId] = useState("");
  const [searched, setSearched] = useState(null);
  const { data, loading } = useApi(
    () => searched ? vaultService.getPrescriptions(searched) : Promise.resolve([]),
    [searched]
  );
  const rx = data || [];
  return (
    <div className="space-y-4">
      <SectionHeader icon={History} title="Patient Prescription History" desc="View prescriptions for a consented patient" />
      <Card className="flex gap-2">
        <input className="mv-input mv-focusable" placeholder="Patient user ID..." value={patientId} onChange={e => setPatientId(e.target.value)} />
        <button className="mv-btn mv-btn-primary" onClick={() => setSearched(patientId)}><Search size={14} /> Load</button>
      </Card>
      {searched && (
        <Card>
          <table className="mv-table">
            <thead><tr><th>Medications</th><th>Issued</th><th>Status</th></tr></thead>
            <tbody>
              {loading && <Loading />}
              {!loading && rx.length === 0 && <Empty msg="No prescriptions found or consent not granted." />}
              {rx.map(p => (
                <tr key={p.prescription_id}>
                  <td>{(p.items || []).map(i => <div key={i.item_id} className="text-sm">{i.medicine_name} {i.dosage}</div>)}</td>
                  <td className="text-xs">{new Date(p.created_at).toLocaleDateString()}</td>
                  <td><Pill_ tone={p.status === "ACTIVE" ? "teal" : "blue"}>{p.status}</Pill_></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
};

/* ---------------------------------------------------------------------- */
/* NURSE VIEWS                                                           */
/* ---------------------------------------------------------------------- */

const NurseOverview = ({ currentUser }) => {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard icon={HeartPulse} label="Vitals Role" value="Active" tone="teal" />
        <StatCard icon={ClipboardCheck} label="Scope" value="By consent" sub="Vitals and administration logs" tone="green" />
        <StatCard icon={ShieldCheck} label="Role" value={currentUser.role} tone="blue" />
      </div>
      <Card>
        <h4 className="font-semibold text-sm mb-3">Role Scope (RBAC)</h4>
        <div className="flex gap-3 flex-wrap">
          <Pill_ tone="green"><Check size={11} /> vitals:write</Pill_>
          <Pill_ tone="green"><Check size={11} /> vitals:read</Pill_>
          <Pill_ tone="blue"><Check size={11} /> prescriptions:read</Pill_>
          <Pill_ tone="red"><X size={11} /> prescriptions:write (denied)</Pill_>
        </div>
        <p className="text-xs mt-3" style={{ color: "var(--text-faint)" }}>
          Logged in as <strong>{currentUser?.full_name}</strong> · {currentUser?.email}
        </p>
      </Card>
    </div>
  );
};

const DoseLog = ({ patientId, rx }) => {
  const url = "/nursing/patients/" + patientId + "/administrations";
  const {data, loading, error, mutate} = useApi(() => api.get(url).then(r => r.data), [patientId]);
  const [item, select] = useState("");
  const [when, change] = useState("");
  const [busy, pending] = useState(false);
  const [message, notify] = useState("");
  const items = rx.flatMap(p => p.items || []);
  const submit = async (e, request) => {
    e.preventDefault();
    if (busy) return;
    pending(true);
    try {
      if (request) {
        await consentService.requestConsent({patient_id: patientId, resource_type:"medication_administrations", permission:"BOTH"});
        notify("Requested. Refresh after patient approval.");
      } else {
        await api.post(url, {item_id:item, given_at:new Date(when).toISOString()});
        select(""); change(""); notify("Administration saved."); mutate();
      }
    } catch (err) {
      const detail = err.response?.data?.detail;
      notify(typeof detail === "string" ? detail : "Could not confirm. Refresh before retrying.");
    } finally { pending(false); }
  };
  return <Card className="space-y-3">
    <h4 className="font-semibold">Administration log · Demo only</h4>
    {loading ? <p>Loading…</p> : error ? error.response?.status === 403 ?
      <button disabled={busy} className="mv-btn mv-btn-primary" onClick={e => submit(e,true)}>Request patient approval to view and record administrations</button>
      : <p>History unavailable. Refresh to retry.</p> : <>
      {items.length > 0 && <form className="space-y-3" onSubmit={e => submit(e,false)}>
        <label>Prescribed medicine and dose<select required className="mv-input" value={item} onChange={e => {select(e.target.value); notify("");}}>
          <option value="">Select medicine…</option>
          {items.map(i => <option key={i.item_id} value={i.item_id}>{i.medicine_name} {i.dosage} · {i.item_id.slice(0,8)}</option>)}
        </select></label>
        <label>Given at (local time)<input required className="mv-input" type="datetime-local" value={when} onChange={e => {change(e.target.value); notify("");}} /></label>
        <button className="mv-btn mv-btn-primary" disabled={busy || !items.some(i => i.item_id === item)}>Record as given</button>
      </form>}
      <h5>Recent administrations (latest 100)</h5>
      {data?.length === 0 && <p>No administrations recorded.</p>}
      {data?.map((a,k) => <p key={k}>{new Date(a.given_at).toLocaleString()} · {a.medicine} {a.dosage} · Nurse {a.nurse.slice(0,8)}</p>)}
    </>}
    <p role="status">{message}</p>
  </Card>;
};

const MedAdminView = () => {
  const { data: patients = [], error: listError, loading: finding, mutate: refresh } = useApi(
    () => nursingService.getNursePatients(), []
  );
  const [patientId, setPatientId] = useState("");
  const [notice, setNotice] = useState("");
  const [requesting, setRequesting] = useState(false);
  const { data, error, loading, mutate } = useApi(
    async () => patientId ? { patientId, rows: await vaultService.getPrescriptions(patientId) } : null,
    [patientId]
  );
  const rx = data?.patientId === patientId && !error ? data.rows.filter(row => row.status === "ACTIVE") : [];
  const requestRead = async () => {
    setRequesting(true);
    try {
      await consentService.requestConsent({ patient_id: patientId, resource_type: "prescriptions", permission: "READ" });
      setNotice("Consent requested. Refresh after patient approval.");
    } catch (err) {
      setNotice(err.response?.status === 409 ? "Request already pending." : "Could not request access.");
    } finally {
      setRequesting(false);
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader icon={ClipboardCheck} title="Medication Administration" desc="View active prescriptions for your assigned patients" />
      <Card className="space-y-3">
        <div>
          <label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>SELECT PATIENT</label>
          <select className="mv-input mt-1" disabled={requesting} value={patientId} onChange={e => { setNotice(""); setPatientId(e.target.value); }}>
            <option value="">Select a patient...</option>
            {(patients || []).map(p => (
              <option key={p.patient_id} value={p.patient_id}>{p.patient_id}</option>
            ))}
          </select>
        </div>
      </Card>

      {listError && <p>Assigned patients unavailable.</p>}
      {!finding && !listError && !patients?.length && <p>No approved assignments yet.</p>}
      <button className="mv-btn mv-btn-ghost" onClick={() => { refresh(); mutate(); setNotice(""); }}>Refresh</button>
      {patientId && error?.response?.status === 403 && <div>
        <p>Prescription read consent required.</p>
        <button className="mv-btn mv-btn-primary" disabled={requesting || !!notice} onClick={requestRead}>Request read access</button>
        <p role="status">{notice}</p>
      </div>}
      {patientId && error && error.response?.status !== 403 && <p>Could not load prescriptions.</p>}
      {patientId && !loading && !error && data?.patientId === patientId && <DoseLog key={patientId} patientId={patientId} rx={rx} />}
      {patientId && !error && (
        <Card>
          <h4 className="font-semibold text-sm mb-3">Active Prescriptions</h4>
          <table className="mv-table">
            <thead><tr><th>Medications</th><th>Issued</th><th>Status</th></tr></thead>
            <tbody>
              {loading && <tr><td colSpan="3" className="text-center py-4 text-gray-500">Loading prescriptions...</td></tr>}
              {!loading && rx.length === 0 && <tr><td colSpan="3" className="text-center py-4 text-gray-500">No active prescriptions.</td></tr>}
              {!loading && rx.map(p => (
                <tr key={p.prescription_id}>
                  <td>{(p.items || []).map(i => <div key={i.item_id} className="text-sm">{i.medicine_name} {i.dosage}</div>)}</td>
                  <td className="text-xs">{new Date(p.created_at).toLocaleDateString()}</td>
                  <td><Pill_ tone={p.status === "ACTIVE" ? "teal" : "blue"}>{p.status}</Pill_></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
};

const QRVerifyView = () => {
  const [scanned, setScanned] = useState(false);
  return (
    <div className="space-y-4">
      <SectionHeader icon={QrCode} title="QR Patient Verification" desc="Scan wristband QR to confirm patient identity before administration" />
      <Card className="flex flex-col items-center text-center py-10">
        <div className="mv-glass p-8 rounded-2xl mb-4" style={{ background: "var(--bg-2)" }}>
          <QrCode size={84} style={{ color: scanned ? "var(--green)" : "var(--text)" }} />
        </div>
        {scanned ? (
          <>
            <Pill_ tone="green"><Check size={12} /> Identity Verified</Pill_>
            <p className="text-xs mt-2" style={{ color: "var(--text-dim)" }}>Verified against medication schedule. Safe to proceed.</p>
          </>
        ) : (
          <button className="mv-btn mv-btn-primary mt-2" onClick={() => setScanned(true)}><ScanLine size={14} /> Simulate Scan</button>
        )}
      </Card>
    </div>
  );
};

const ScheduleView = () => (
  <div className="space-y-4">
    <SectionHeader icon={CalendarClock} title="Medication Schedule" desc="Today's dosing timeline — data is live from patient prescriptions" />
    <Card>
      <p className="text-sm mb-4" style={{ color: "var(--text-dim)" }}>
        Scheduled doses are derived from active prescriptions in the vault. Use Patient Search to look up a specific patient's active prescriptions.
      </p>
      <div className="mv-chip teal"><ShieldCheck size={11} /> Prescriptions fetched live — no hardcoded schedule data</div>
    </Card>
  </div>
);

/* ---------------------------------------------------------------------- */
/* PHARMACIST VIEWS                                                      */
/* ---------------------------------------------------------------------- */

const PharmacyOverview = ({ go }) => (
  <Card>
    <h2>Prescription verification</h2>
    <p>Use the signed payload from a demo patient's prescription QR.</p>
    <button className="mv-btn mv-btn-primary" onClick={() => go("verify")}>Verify prescription</button>
  </Card>
);

function PharmacyAction({ dispensing }) {
  const [payload, setPayload] = useState("");
  const [verified, setVerified] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(dispense) {
    setBusy(true);
    setMessage("");
    try {
      const path = dispense ? "/pharmacy/" + verified.prescription_id + "/dispense" : "/pharmacy/verify-qr";
      const { data } = await api.post(path, { qr_payload: payload.trim() });
      if (dispense) {
        setVerified(null);
        setPayload("");
        setMessage(data.message || data.status);
      } else {
        setVerified(data.verified ? data : null);
        setMessage(data.verified ? "Signature verified. Status: " + data.status : "Verification failed.");
      }
    } catch (error) {
      setVerified(null);
      const detail = error.response?.data?.detail;
      setMessage(typeof detail === "string" ? detail : "Could not complete this action. Check the signed QR payload.");
    } finally {
      setBusy(false);
    }
  }
  return <Card>
    <h2>{dispensing ? "Dispensing Interface" : "Verify Prescription"}</h2>
    <textarea className="mv-input" placeholder="Paste signed QR payload" disabled={busy} value={payload}
      onChange={e => { setPayload(e.target.value); setVerified(null); setMessage(""); }} />
    <button className="mv-btn mv-btn-primary" disabled={busy || !payload.trim()} onClick={() => submit(false)}>Verify Authenticity</button>
    <p role="status">{message}</p>
    {verified?.items?.map((item, i) => <p key={i}>{item.medicine_name} {item.dosage}</p>)}
    {dispensing && verified?.status === "ACTIVE" &&
      <button className="mv-btn mv-btn-primary" disabled={busy} onClick={() => submit(true)}>Confirm Dispense</button>}
  </Card>;
}
const VerifyView = () => <PharmacyAction dispensing={false} />;
const DispenseView = () => <PharmacyAction dispensing />;

const InteractionsView = () => {
  const { data, loading, error, mutate } = useApi(
    () => api.get("/pharmacy/interaction-rules").then(response => response.data), []
  );
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const rules = data || [];
  const names = [...new Set(rules.flatMap(rule => [rule.a, rule.b]))].sort();
  const match = rules.find(rule =>
    (rule.a === first && rule.b === second) || (rule.b === first && rule.a === second)
  );
  return <Card>
    <SectionHeader icon={AlertTriangle} title="Interaction checker"
      desc="Limited demo dataset for classroom use only. Never use this result for treatment decisions." />
    {loading ? <p>Loading demo rules...</p> : error || !names.length ?
      <button className="mv-btn mv-btn-ghost" onClick={mutate}>Rules unavailable. Retry</button> :
      <div className="grid gap-4 sm:grid-cols-2">
        <label>First medicine
          <select className="mv-input" value={first} onChange={e => setFirst(e.target.value)}>
            <option value="">Select medicine</option>
            {names.map(name => <option key={name} disabled={name === second}>{name}</option>)}
          </select>
        </label>
        <label>Second medicine
          <select className="mv-input" value={second} onChange={e => setSecond(e.target.value)}>
            <option value="">Select medicine</option>
            {names.map(name => <option key={name} disabled={name === first}>{name}</option>)}
          </select>
        </label>
      </div>}
    {!loading && !error && first && second && <p role="status" className="mt-4">
      {match ? "Demo interaction flagged. Dataset severity: " + match.severity :
        "Unassessed pair. The demo contains no rule for this combination. Safety is unknown."}
    </p>}
  </Card>;
};

const InsuranceOverview = ({ currentUser }) => {
  const { data, loading, error, mutate } = useApi(() => insuranceService.getClaims(), [currentUser?.user_id]);
  const claims = Array.isArray(data) ? data : [];
  if(error) return <Card>Claims unavailable.</Card>;
  const pending = claims.filter(c => c.status === "PENDING").length;
  const approved = claims.filter(c => c.status === "APPROVED").length;
  const rejected = claims.filter(c => c.status === "REJECTED").length;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={FileText} label="Total Claims" value={loading ? "…" : claims.length} tone="teal" />
        <StatCard icon={Clock} label="Pending Review" value={loading ? "…" : pending} tone="amber" />
        <StatCard icon={Check} label="Approved" value={loading ? "…" : approved} tone="green" />
        <StatCard icon={X} label="Rejected" value={loading ? "…" : rejected} tone="red" />
      </div>
    </div>
  );
};

const ClaimsView = ({ currentUser }) => {
  const { data, loading, error, mutate } = useApi(() => insuranceService.getClaims(), [currentUser?.user_id]);
  const claims = Array.isArray(data) ? data : [];
  const [updating, setUpdating] = useState({});
  const statusTone = s => s === "APPROVED" ? "green" : s === "REJECTED" ? "red" : "amber";

  const update = async (claimId, status) => {
    setUpdating(u => ({ ...u, [claimId]: true }));
    try {
      await insuranceService.updateClaimStatus(claimId, status);
      await mutate();
    } catch (e) {
      alert(e?.response?.data?.detail || "Update failed");
      setUpdating(u => ({ ...u, [claimId]: false }));
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader icon={FileText} title="Claims Review" desc="Insurance claims awaiting verification" />{error && <p>Claims unavailable.</p>}
      <Card>
        <table className="mv-table">
          <thead><tr><th>Claim ID</th><th>Resource</th><th>Amount</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>
            {loading && <Loading />}
            {!loading && !error && claims.length === 0 && <Empty msg="No claims found." />}
            {claims.map(c => (
              <tr key={c.claim_id}>
                <td className="mv-font-mono text-xs">{c.claim_id.slice(0, 8)}…</td>
                <td className="text-xs">{c.resource_type}</td>
                <td className="font-medium">&#8377;{c.amount?.toLocaleString()}</td>
                <td><Pill_ tone={statusTone(c.status)}>{c.status}</Pill_></td>
                <td className="text-xs">{new Date(c.created_at).toLocaleDateString()}</td>
                <td>
                  {c.status === "PENDING" && (
                    <div className="flex gap-1">
                      <button className="mv-btn mv-btn-primary py-1 px-2 text-xs" disabled={updating[c.claim_id]}
                        onClick={() => update(c.claim_id, "APPROVED")}><Check size={11} /> Approve</button>
                      <button className="mv-btn mv-btn-danger py-1 px-2 text-xs" disabled={updating[c.claim_id]}
                        onClick={() => update(c.claim_id, "REJECTED")}><X size={11} /> Reject</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

const AnomaliesView = () => {
  const {data,loading,error}=useApi(()=>insuranceService.getClaims(),[]);
  const groups=new Map();
  for(const claim of data || []){
    const key=[claim.patient_id,claim.resource_type,claim.resource_id].join(":");
    groups.set(key,[...(groups.get(key)||[]),claim]);
  }
  const repeats=[...groups.values()].filter(rows=>rows.length>1);
  return <Card><h2>Repeated claim references</h2>
    <p>Checks only your claims for repeated records. Patient fraud alerts are restricted. A repeat alone does not establish fraud.</p>
    {error ? <p>Claims unavailable.</p> : loading ? <p>Loading…</p> : repeats.length===0 ? <p>No repeated records found.</p> :
      repeats.map(rows=><p key={rows[0].claim_id}>{rows[0].resource_type} · {rows.length} claims · {rows.map(r=>r.claim_id.slice(0,8)).join(", ")}</p>)}
  </Card>;
};

/* ---------------------------------------------------------------------- */
/* ADMIN / SHARED PLATFORM VIEWS                                         */
/* ---------------------------------------------------------------------- */

const analyticsTrend = [
  { m: "Jan", access: 320, prescriptions: 150 },
  { m: "Feb", access: 450, prescriptions: 220 },
  { m: "Mar", access: 510, prescriptions: 280 },
  { m: "Apr", access: 680, prescriptions: 350 },
  { m: "May", access: 820, prescriptions: 410 },
  { m: "Jun", access: 950, prescriptions: 520 }
];

const AdminOverview = () => {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchPending = async () => {
    try {
      const data = await adminService.getPendingVerifications();
      setPendingUsers(data || []);
    } catch (err) {
      alert("Could not load local records. Refresh to retry.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleVerify = async (userId, approve) => {
    setActionLoading(true);
    try {
      await adminService.verifyLicense(userId, approve);
      await fetchPending();
    } catch (err) {
      alert("Verification action failed.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-5"><p>Sample metrics and trends. License requests and ledger entries use local data.</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Active Users" value="2,481" tone="teal" />
        <StatCard icon={ShieldCheck} label="System Uptime" value="99.98%" tone="green" />
        <StatCard icon={ShieldAlert} label="Open Threats" value="0" tone="blue" />
        <StatCard icon={Server} label="Vault Shards" value="64" sub="Distributed across 3 regions" tone="amber" />
      </div>

      <Card>
        <h4 className="font-semibold text-sm mb-3">Pending License Verifications</h4>
        {loading ? <div className="p-4 text-center text-sm text-gray-500">Loading pending verifications...</div> :
          <table className="mv-table">
            <thead><tr><th>User ID</th><th>Email</th><th>Role</th><th>Applicant</th><th>Actions</th></tr></thead>
            <tbody>
              {pendingUsers.map(u => (
                <tr key={u.user_id}>
                  <td className="text-xs mv-font-mono" title={u.user_id}>{u.user_id.slice(0, 8)}...</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td className="text-xs text-gray-500">
                    <div>{u.full_name}</div>
                    <div>Verify credentials separately before approval.</div>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="mv-btn mv-btn-primary text-xs py-1 px-2" disabled={actionLoading} onClick={() => handleVerify(u.user_id, true)}>Approve</button>
                      <button className="mv-btn mv-btn-danger text-xs py-1 px-2" disabled={actionLoading} onClick={() => handleVerify(u.user_id, false)}>Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
              {pendingUsers.length === 0 && <tr><td colSpan="5" className="text-center py-6 text-gray-500">No pending verifications.</td></tr>}
            </tbody>
          </table>
        }
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2" style={{ height: 300 }}>
          <h4 className="font-semibold text-sm mb-3">Platform Activity (6 Months)</h4>
          <ResponsiveContainer width="100%" height="90%">
            <AreaChart data={analyticsTrend}>
              <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0FB6AA" stopOpacity={0.5} /><stop offset="100%" stopColor="#0FB6AA" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="m" stroke="var(--text-faint)" fontSize={11} />
              <YAxis stroke="var(--text-faint)" fontSize={11} />
              <Tooltip contentStyle={{ background: "var(--panel-solid)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 12 }} />
              <Area type="monotone" dataKey="access" stroke="#0FB6AA" fill="url(#g1)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <TrustLedger />
      </div>
    </div>
  );
};

const AICenterView = ({ currentUser }) => {
  const {data:fraudData,loading:fraudLoading,error:fraudError}=useApi(()=>api.get("/fraud/alerts").then(r=>r.data),[]);
  const alerts=fraudData?.alerts || [];
  const fraudHeatLive=[...new Set(alerts.map(a=>a.category))].map(region=>({region,score:alerts.filter(a=>a.category===region).length}));
  const fraudAlertsLive = alerts.slice(0, 2).map((alert, i) => ({
    id: alert.alert_id,
    title: `${alert.category.replace(/_/g, ' ')} detected`,
    level: alert.severity === "SEVERE" ? "High" : alert.severity === "MODERATE" ? "Medium" : "Low"
  }));

  return (
    <div className="space-y-5">
      <SectionHeader icon={Sparkles} title="AI Intelligence Center" desc="Clinical safety, case matching, fraud detection & assistant — unified" />

      <Card>
        <div className="flex items-center gap-2 mb-3"><ShieldCheck size={16} style={{ color: "var(--teal-deep)" }} /><h4 className="font-semibold text-sm">Clinical Safety Agent</h4></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <StatCard icon={AlertTriangle} label="Interaction Risk Detected" value="3" tone="amber" />
          <StatCard icon={Pill} label="Duplicate Meds Found" value="1" tone="red" />
          <StatCard icon={ShieldAlert} label="Allergy Conflicts" value="0" tone="green" />
        </div>
        <table className="mv-table">
          <thead><tr><th>Pair / Conflict</th><th>Risk Score</th><th>Note</th></tr></thead>
          <tbody>{drugInteractions.map((d, i) => (
            <tr key={i}><td>{d.pair}</td><td><Pill_ tone={RiskTone(d.risk)}>{d.risk}</Pill_></td><td style={{ color: "var(--text-dim)" }}>{d.note}</td></tr>
          ))}</tbody>
        </table>
      </Card>

      <Card>
        <div className="flex items-center gap-2 mb-3"><Activity size={16} style={{ color: "var(--blue)" }} /><h4 className="font-semibold text-sm">Similar Case Matching</h4></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {similarCases.map((c) => (
            <div key={c.id} className="mv-glass p-3 rounded-xl">
              <div className="flex items-center justify-between"><span className="mv-font-mono text-xs" style={{ color: "var(--text-faint)" }}>{c.id}</span><Pill_ tone="blue">{c.match}% match</Pill_></div>
              <p className="text-sm font-medium mt-2">{c.condition}</p>
              <p className="text-xs mt-1" style={{ color: "var(--text-dim)" }}>{c.outcome}</p>
              <div className="mv-progress-track mt-2"><div className="mv-progress-fill" style={{ width: `${c.success}%` }} /></div>
              <p className="text-xs mt-1" style={{ color: "var(--text-faint)" }}>{c.success}% treatment success rate</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <div className="flex items-center gap-2 mb-3"><Radar size={16} style={{ color: "var(--red)" }} /><h4 className="font-semibold text-sm">Alert counts · latest page</h4></div>
        {fraudError ? <p>Alerts unavailable.</p> : fraudLoading ? (
          <p className="text-center py-4 text-gray-400">Loading fraud data...</p>
        ) : (
          <>
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fraudHeatLive} layout="vertical" margin={{ left: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis type="number" stroke="var(--text-faint)" fontSize={11} />
                  <YAxis type="category" dataKey="region" stroke="var(--text-faint)" fontSize={11} width={140} />
                  <Tooltip contentStyle={{ background: "var(--panel-solid)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 12 }} />
                  <Bar dataKey="score" radius={[0, 8, 8, 0]}>
                    {fraudHeatLive.map((f, i) => <Cell key={i} fill={f.score > 50 ? "#E5484D" : f.score > 30 ? "#F2A93B" : "#0FB6AA"} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-3">
              {fraudAlertsLive.length === 0 ? (
                <div className="text-center py-2 text-sm text-gray-400">No recent fraud alerts</div>
              ) : (
                fraudAlertsLive.map(f => (
                  <div key={f.id} className="flex items-center justify-between text-sm">
                    <span>{f.title}</span><Pill_ tone={RiskTone(f.level)}>{f.level}</Pill_>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </Card>

      <Card>
        <div className="flex items-center gap-2 mb-2"><Bot size={16} style={{ color: "var(--teal-deep)" }} /><h4 className="font-semibold text-sm">AI Medical Assistant</h4></div>
        <p className="text-sm" style={{ color: "var(--text-dim)" }}>Patient-facing conversational AI for medication explanations, side-effect information, and general guidance. Available under each patient's dashboard.</p>
        <div className="mv-chip amber mt-3"><AlertTriangle size={11} /> For informational purposes only — not a substitute for professional medical advice.</div>
      </Card>
    </div>
  );
};

const SecurityCenterView = () => {
  const [exercise, setExercise] = useState("");
  const runExercise = async () => {
    setExercise("Running");
    try {
      await runRotationExercise();
      setExercise("Verified the migrated sample and a new sample with the second temporary key.");
    } catch {
      setExercise("Verification failed. Check browser support for Web Crypto.");
    }
  };
  const pieData = [{ name: "Encrypted", value: 100 }];
  return (
    <div className="space-y-5">
      <SectionHeader icon={Shield} title="Security Center" desc="Illustrative security metrics only. No live infrastructure monitoring." />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Lock} label="Encryption" value="AES-256" sub="End-to-end" tone="teal" />
        <StatCard icon={FileSignature} label="Signature Verification" value="100%" sub="All RX cryptographically signed" tone="blue" />
        <StatCard icon={UserCog} label="RBAC Policies" value="6 roles" sub="Least-privilege enforced" tone="green" />
        <StatCard icon={Fingerprint} label="MFA Coverage" value="98.4%" tone="amber" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <h4 className="font-semibold text-sm mb-3">Threat Monitoring</h4>
          <div className="space-y-2.5">
            {[
              { t: "Brute-force login attempt blocked", lv: "Medium", time: "12 min ago" },
              { t: "Anomalous geo-access pattern", lv: "Low", time: "2 hrs ago" },
              { t: "Expired session token rejected", lv: "Low", time: "5 hrs ago" },
            ].map((x, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2"><Radar size={13} style={{ color: "var(--text-faint)" }} />{x.t}</div>
                <div className="flex items-center gap-2"><Pill_ tone={RiskTone(x.lv)}>{x.lv}</Pill_><span className="text-xs" style={{ color: "var(--text-faint)" }}>{x.time}</span></div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="flex flex-col items-center justify-center">
          <ResponsiveContainer width="100%" height={140}>
            <RadialBarChart innerRadius="70%" outerRadius="100%" data={pieData} startAngle={90} endAngle={-270}>
              <RadialBar dataKey="value" cornerRadius={20} fill="#0FB6AA" />
            </RadialBarChart>
          </ResponsiveContainer>
          <p className="mv-font-display text-xl font-bold -mt-16">100%</p>
          <p className="text-xs mt-12" style={{ color: "var(--text-dim)" }}>Records fully encrypted</p>
        </Card>
      </div>
      <Card className="flex items-center justify-between">
        <div>
          <h4 className="font-semibold text-sm">Key rotation exercise</h4>
          <p className="text-xs mt-1" style={{ color: "var(--text-dim)" }}>Temporary browser keys and sample data only. Vault key rotation is disabled.</p><p role="status" className="text-xs">{exercise}</p>
        </div>
        <button className="mv-btn mv-btn-primary" disabled={exercise === "Running"} onClick={runExercise}><KeyRound size={14} /> Run sample rotation</button>
      </Card>
      <Card>
        <h4 className="font-semibold text-sm mb-3">Compliance Indicators</h4>
        <div className="flex gap-3 flex-wrap">
          {["HIPAA-aligned", "ISO 27001 controls", "SOC 2 Type II", "GDPR data rights"].map(c => <Pill_ key={c} tone="green"><BadgeCheck size={11} /> {c}</Pill_>)}
        </div>
      </Card>
    </div>
  );
};

const AuditView = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const data = await auditService.getLogs(0, 100);
        setLogs(data || []);
      } catch (err) {
        alert("Could not load local records. Refresh to retry.");
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <div className="space-y-5">
      <SectionHeader icon={ScrollText} title="Audit & Transparency Dashboard" desc="System-wide access log monitoring" />
      <Card>
        {loading ? <div className="p-4 text-center text-sm text-gray-500">Loading audit logs...</div> :
          <div className="overflow-x-auto">
            <table className="mv-table w-full">
              <thead><tr><th>Time</th><th>User ID</th><th>Action</th><th>Resource Type</th><th>Resource ID</th><th>Reason</th><th>IP Address</th></tr></thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log.log_id}>
                    <td className="text-xs whitespace-nowrap">{new Date(log.accessed_at).toLocaleString()}</td>
                    <td className="text-xs mv-font-mono" title={log.user_id}>{log.user_id?.slice(0, 8) || "System"}...</td>
                    <td><Pill_ tone={log.action.includes("CREATE") || log.action.includes("WRITE") ? "green" : log.action.includes("READ") ? "blue" : "amber"}>{log.action}</Pill_></td>
                    <td className="text-xs">{log.resource_type || "-"}</td>
                    <td className="text-xs mv-font-mono" title={log.resource_id}>{log.resource_id ? log.resource_id.slice(0, 8) + "..." : "-"}</td>
                    <td className="text-xs">{log.reason || "-"}</td>
                    <td className="text-xs mv-font-mono">{log.ip_address}</td>
                  </tr>
                ))}
                {logs.length === 0 && <tr><td colSpan="7" className="text-center py-6 text-gray-500">No logs found.</td></tr>}
              </tbody>
            </table>
          </div>
        }
      </Card>
    </div>
  );
};

const COLORS = ["#0FB6AA", "#2F6FE0", "#F2A93B", "#E5484D"];
const AnalyticsView = () => {
  const {data,loading,error}=useApi(()=>auditService.getStats(),[]);
  return <Card><h2>Local audit activity</h2>
    {error ? <p>Statistics unavailable.</p> : loading ? <p>Loading…</p> : <>
    <p>Total events · {data?.total_logs}</p>
    <table className="mv-table"><thead><tr><th>Action</th><th>Events</th></tr></thead>
    <tbody>{Object.entries(data?.action_counts||{}).map(([k,v])=><tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table></>}
  </Card>;
};

const UsersView = () => {
  const { data: usersData, loading, error } = useApi(() => adminService.getAllUsers(), []);
  const users = usersData || [];

  return (
    <div className="space-y-4">
      <SectionHeader icon={Users} title="User Management" desc="Read-only directory. Use registration to add a user." />
      <Card>
        {loading ? (
          <p className="text-center py-8 text-gray-400">Loading users...</p>
        ) : error ? (
          <p className="text-center py-8 text-red-400">Failed to load users</p>
        ) : (
          <table className="mv-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {users.length === 0 ? <Empty msg="No users found." /> : users.map((u) => (
                <tr key={u.user_id}>
                  <td>{u.full_name}</td>
                  <td className="text-sm" style={{ color: "var(--text-dim)" }}>{u.email}</td>
                  <td><Pill_ tone="blue">{u.role}</Pill_></td>
                  <td><Pill_ tone={u.status === "ACTIVE" ? "green" : "amber"}>{u.status}</Pill_></td>
                  <td>Read only</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
};


/* ---------------------------------------------------------------------- */
/* VITALS & CONSENTS VIEWS (Phase 4 & 6)                                  */
/* ---------------------------------------------------------------------- */



const VitalsHistoryView = ({ currentUser }) => {
  const [vitals, setVitals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ hr: "", bps: "", bpd: "", temp: "", spo2: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchVitals = async () => {
    try {
      const data = await nursingService.getVitals(currentUser.user_id);
      setVitals(data.vitals || []);
    } catch (err) {
      console.error("Failed to fetch vitals", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) fetchVitals();
  }, [currentUser]);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/nursing/vitals', {
        patient_id: currentUser.user_id,
        heart_rate_bpm: parseInt(form.hr) || null,
        blood_pressure_systolic: parseInt(form.bps) || null,
        blood_pressure_diastolic: parseInt(form.bpd) || null,
        temperature_celsius: parseFloat(form.temp) || null,
        spo2_percent: parseInt(form.spo2) || null,
        notes: form.notes
      });
      await fetchVitals();
      setShowAdd(false);
      setForm({ hr: "", bps: "", bpd: "", temp: "", spo2: "", notes: "" });
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.detail || "Failed to add vitals");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionHeader icon={HeartPulse} title="Vitals History" desc="Longitudinal tracking of your vital signs" />
        <button className="mv-btn mv-btn-primary text-xs py-1.5 px-3" onClick={() => setShowAdd(!showAdd)}>
          {showAdd ? "Cancel" : "+ Record Vitals"}
        </button>
      </div>

      {showAdd && (
        <Card className="mb-4">
          <form onSubmit={handleAdd} className="space-y-3">
            <h4 className="font-semibold text-sm">Record New Vitals</h4>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <input className="mv-input" type="number" placeholder="HR (bpm)" value={form.hr} onChange={e => setForm({ ...form, hr: e.target.value })} />
              <input className="mv-input" type="number" placeholder="BP Sys" value={form.bps} onChange={e => setForm({ ...form, bps: e.target.value })} />
              <input className="mv-input" type="number" placeholder="BP Dia" value={form.bpd} onChange={e => setForm({ ...form, bpd: e.target.value })} />
              <input className="mv-input" type="number" step="0.1" placeholder="Temp (°C)" value={form.temp} onChange={e => setForm({ ...form, temp: e.target.value })} />
              <input className="mv-input" type="number" placeholder="SpO2 (%)" value={form.spo2} onChange={e => setForm({ ...form, spo2: e.target.value })} />
            </div>
            <input className="mv-input" placeholder="Notes (optional)" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            <button type="submit" className="mv-btn mv-btn-primary w-full" disabled={submitting}>
              {submitting ? "Saving..." : "Save Record"}
            </button>
          </form>
        </Card>
      )}

      <Card>
        {loading ? <div className="p-4 text-center text-sm text-gray-500">Fetching records...</div> :
          <table className="mv-table">
            <thead><tr><th>Date</th><th>Heart Rate</th><th>Blood Pressure</th><th>Temp</th><th>SpO2</th><th>Notes</th></tr></thead>
            <tbody>
              {vitals.map((v, i) => (
                <tr key={i}>
                  <td className="text-xs">{new Date(/(Z|[+-]\d\d:\d\d)$/.test(v.recorded_at) ? v.recorded_at : v.recorded_at+"Z").toLocaleString()}</td>
                  <td className="font-medium">{v.heart_rate_bpm} bpm</td>
                  <td>{v.blood_pressure_systolic}/{v.blood_pressure_diastolic}</td>
                  <td>{v.temperature_celsius}°C</td>
                  <td>{v.spo2_percent || v.spo2_percentage}%</td>
                  <td className="text-xs" style={{ color: "var(--text-dim)" }}>{v.notes || v.clinical_notes}</td>
                </tr>
              ))}
              {vitals.length === 0 && <tr><td colSpan="6" className="text-center py-6 text-gray-500">No vitals found.</td></tr>}
            </tbody>
          </table>
        }
      </Card>
    </div>
  );
};

const VitalsManagementView = ({ currentUser }) => {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const [patients, setPatients] = useState([]);
  const [patientId, setPatientId] = useState("");

  const [hr, setHr] = useState("");
  const [bpSys, setBpSys] = useState("");
  const [bpDia, setBpDia] = useState("");
  const [temp, setTemp] = useState("");
  const [spo2, setSpo2] = useState("");
  const [notes, setNotes] = useState("");

  const [notice, setNotice] = useState("");
  const loadPatients = async () => {
    try {
      const rows = await nursingService.getNursePatients();
      const eligible = rows.filter(p => p.assignments.some(a =>
        ["vitals", "all"].includes(a.resource_type) && ["WRITE", "BOTH"].includes(a.permission)
      ));
      setPatients(eligible);
      setNotice(eligible.length ? "" : "No approved vitals write assignments.");
    } catch {
      setNotice("Could not load assignments.");
    }
  };
  useEffect(() => { loadPatients(); }, []);
  const clearForm = () => {
    setHr(""); setBpSys(""); setBpDia(""); setTemp(""); setSpo2(""); setNotes(""); setSaved(false);
  };

  const handleRecord = async () => {
    setSaved(false);
    const values = [hr, bpSys, bpDia, temp, spo2].map(value => value.trim() ? Number(value) : null);
    if (!values.some(v => v !== null) || values.some(v => v !== null && !Number.isFinite(v))) {
      setNotice("Enter at least one numeric measurement.");
      return;
    }
    setNotice("");
    setLoading(true);
    try {
      await api.post("/nursing/vitals", {
        patient_id: patientId,
        heart_rate_bpm: values[0],
        blood_pressure_systolic: values[1],
        blood_pressure_diastolic: values[2],
        temperature_celsius: values[3],
        spo2_percent: values[4],
        notes: notes.trim()
      });
      clearForm();
      setSaved(true);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setNotice(typeof detail === "string" ? detail : detail?.[0]?.msg || "Could not save vitals.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader icon={HeartPulse} title="Vitals Management" desc="Record patient vital signs (requires vitals:write consent)" />
      <Card className="space-y-3">
        <button className="mv-btn mv-btn-ghost" disabled={loading} onClick={loadPatients}>Refresh assignments</button>
        {notice && <p role="status">{notice}</p>}
        <fieldset disabled={loading} onChange={() => setSaved(false)}>
        <div>
          <label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>SELECT PATIENT</label>
          <select className="mv-input mt-1" value={patientId} onChange={e => { clearForm(); setPatientId(e.target.value); setNotice(""); }}>
            <option value="">Select a patient...</option>
            {patients.map(p => (
              <option key={p.patient_id} value={p.patient_id}>{p.patient_id}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div><label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>HR</label><input className="mv-input mt-1" placeholder="bpm" value={hr} onChange={e => setHr(e.target.value)} /></div>
          <div><label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>BP SYS</label><input className="mv-input mt-1" placeholder="mmHg" value={bpSys} onChange={e => setBpSys(e.target.value)} /></div>
          <div><label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>BP DIA</label><input className="mv-input mt-1" placeholder="mmHg" value={bpDia} onChange={e => setBpDia(e.target.value)} /></div>
          <div><label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>TEMP</label><input className="mv-input mt-1" placeholder="°C" value={temp} onChange={e => setTemp(e.target.value)} /></div>
          <div><label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>SpO2</label><input className="mv-input mt-1" placeholder="%" value={spo2} onChange={e => setSpo2(e.target.value)} /></div>
        </div>
        <div><label className="text-xs font-semibold" style={{ color: "var(--text-faint)" }}>CLINICAL NOTES</label><textarea className="mv-input mt-1" rows={2} placeholder="Observations..." value={notes} onChange={e => setNotes(e.target.value)} /></div>
        <div className="flex justify-end mt-2">
          <button className="mv-btn mv-btn-primary" onClick={handleRecord} disabled={loading || !patients.some(p => p.patient_id === patientId)}><Check size={14} /> {loading ? "Encrypting..." : "Record Vitals"}</button>
        </div>
        </fieldset>
        {saved && <div className="mv-chip green mt-2"><Lock size={11} /> Vitals saved</div>}
      </Card>
    </div>
  );
};

const DoctorCareTeamView = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAdd, setShowAdd] = useState(false);
  const [patientId, setPatientId] = useState("");
  const [nurseId, setNurseId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchAssignments = async () => {
    try {
      const data = await nursingService.getAssignments();
      setAssignments(data || []);
    } catch (err) {
      console.error("Failed to fetch assignments", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const handleAssign = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await nursingService.assignNurse({
        patient_id: patientId,
        nurse_id: nurseId,
        resource_type: "vitals",
        permission: "WRITE"
      });
      await fetchAssignments();
      setShowAdd(false);
      setPatientId("");
      setNurseId("");
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.detail || "Failed to assign nurse. Check if you have an active patient consent with delegation allowed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevoke = async (assignmentId) => {
    try {
      await nursingService.removeNurse(assignmentId);
      await fetchAssignments();
    } catch (err) {
      alert("Failed to revoke assignment.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionHeader icon={Users} title="Care Team Management" desc="Assign nurses to your patients' care teams" />
        <button className="mv-btn mv-btn-primary text-xs py-1.5 px-3" onClick={() => setShowAdd(!showAdd)}>
          {showAdd ? "Cancel" : "+ Assign Nurse"}
        </button>
      </div>

      {showAdd && (
        <Card className="mb-4">
          <form onSubmit={handleAssign} className="space-y-3">
            <h4 className="font-semibold text-sm">New Assignment (Full Clinical Access)</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><label className="text-xs font-semibold text-gray-500">PATIENT ID</label><input className="mv-input mt-1" required value={patientId} onChange={e => setPatientId(e.target.value)} /></div>
              <div><label className="text-xs font-semibold text-gray-500">NURSE ID</label><input className="mv-input mt-1" required value={nurseId} onChange={e => setNurseId(e.target.value)} /></div>
            </div>
            <button type="submit" className="mv-btn mv-btn-primary w-full mt-2" disabled={submitting}>
              {submitting ? "Assigning..." : "Assign Nurse"}
            </button>
          </form>
        </Card>
      )}

      <Card>
        {loading ? <div className="p-4 text-center text-sm text-gray-500">Fetching assignments...</div> :
          <table className="mv-table">
            <thead><tr><th>Assignment ID</th><th>Patient ID</th><th>Nurse ID</th><th>Resource</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {assignments.map((a, i) => (
                <tr key={i}>
                  <td className="text-xs mv-font-mono" title={a.assignment_id}>{a.assignment_id.slice(0, 8)}...</td>
                  <td className="text-xs mv-font-mono">{a.patient_id.slice(0, 8)}...</td>
                  <td className="text-xs mv-font-mono">{a.nurse_id.slice(0, 8)}...</td>
                  <td>{a.resource_type} ({a.permission})</td>
                  <td><Pill_ tone={a.status === "ACTIVE" ? "green" : "red"}>{a.status}</Pill_></td>
                  <td>
                    {a.status === "ACTIVE" && (
                      <button className="mv-btn mv-btn-danger text-xs py-1 px-2" onClick={() => handleRevoke(a.assignment_id)}>
                        <X size={12} /> Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {assignments.length === 0 && <tr><td colSpan="6" className="text-center py-6 text-gray-500">No active assignments.</td></tr>}
            </tbody>
          </table>
        }
      </Card>
    </div>
  );
};

/* ---------------------------------------------------------------------- */
/* LAB & BLOOD BANK VIEWS                                                 */
/* ---------------------------------------------------------------------- */

const LabOverview = () => (
  <div className="space-y-4">
    <SectionHeader icon={LayoutDashboard} title="Lab Technician Overview" desc="Dashboard for incoming lab requests" />
    <Card>
      <p className="text-sm text-gray-500">Welcome to the Lab Technician portal. Select 'Lab Requests' to view and process incoming requests.</p>
    </Card>
  </div>
);

const LabRequestsView = ({ currentUser }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [uploadingFor, setUploadingFor] = useState(null);

  const [docType, setDocType] = useState("LAB_SUMMARY");
  const [summaryText, setSummaryText] = useState("");
  const [file, setFile] = useState(null);

  const [failed, setFailed] = useState(false);
  const [patient, setPatient] = useState("");
  const [notice, setNotice] = useState("");
  const resetUpload = id => {
    setUploadingFor(id); setFile(null); setSummaryText(""); setDocType("LAB_SUMMARY");
  };
  async function requestAccess(e) {
    e.preventDefault();
    setActionLoading(true);
    try {
      await consentService.requestConsent({patient_id:patient.trim(),resource_type:"lab_requests",permission:"BOTH"});
      setNotice("Access requested. Refresh after patient approval.");
    } catch(err) { setNotice(err.response?.status===409 ? "Access already active or requested. Check patient approval." : "Could not request access. Check the patient profile ID."); }
    finally {setActionLoading(false);}
  }
  const fetchRequests = async () => {
    setLoading(true);
    setFailed(false);
    try {
      const data = await labService.getRequests();
      setRequests(data || []);
    } catch (err) {
      setFailed(true); setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleStart = async (id) => {
    setActionLoading(true);
    try {
      await labService.startRequest(id);
      await fetchRequests();
    } catch (err) {
      alert("Could not start. Check read and write approval, then refresh.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please select a file.");
    setActionLoading(true);

    const formData = new FormData();
    formData.append("document_type", docType);
    formData.append("summary_text", summaryText);
    formData.append("file", file);

    try {
      await labService.uploadReport(uploadingFor, formData);
      setNotice("Report uploaded."); setUploadingFor(null);
      setDocType("LAB_SUMMARY");
      setSummaryText("");
      setFile(null);
      await fetchRequests();
    } catch (err) {
      alert("Failed to upload report. " + (err.response?.data?.detail || ""));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader icon={FlaskConical} title="Lab Requests" desc="Manage patient test requests and upload reports" />

      <Card>
        <form onSubmit={requestAccess} className="space-y-2">
          <label>Demo patient profile ID<input className="mv-input" required value={patient} onChange={e=>setPatient(e.target.value)} /></label>
          <button className="mv-btn mv-btn-primary" disabled={actionLoading || !patient.trim()}>Request lab queue read and write access</button>
          <button type="button" className="mv-btn mv-btn-ghost" disabled={loading || actionLoading} onClick={()=>{resetUpload(null);setNotice("");fetchRequests();}}>Refresh queue</button>
        </form>
        <p role="status">{notice}</p>
      </Card>
      {uploadingFor && (
        <Card className="mb-4">
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-semibold text-sm">Upload Report · {requests.find(r=>r.request_id===uploadingFor)?.test_name} · {uploadingFor.slice(0,8)}</h4>
            <button className="text-xs text-gray-500 hover:text-gray-700" disabled={actionLoading} onClick={() => resetUpload(null)}>Cancel</button>
          </div>
          <form onSubmit={handleUploadSubmit} className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-gray-500">DOCUMENT TYPE</label>
              <select className="mv-input mt-1" value={docType} onChange={e => { setDocType(e.target.value); setFile(null); }}>
                <option value="LAB_SUMMARY">Lab Summary (pdf, txt, csv)</option>
                <option value="MRI">MRI (dcm, jpg, png)</option>
                <option value="CT_SCAN">CT Scan (dcm, jpg, png)</option>
                <option value="XRAY">X-Ray (dcm, jpg, png)</option>
                <option value="PDF_REPORT">PDF Report</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500">SUMMARY / NOTES</label>
              <textarea className="mv-input mt-1" rows="3" required value={summaryText} onChange={e => setSummaryText(e.target.value)} placeholder="Summary notes..." />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500">REPORT FILE</label>
              <input key={docType} type="file" className="mv-input mt-1" required
                accept={docType === "PDF_REPORT" ? ".pdf" : docType === "LAB_SUMMARY" ? ".pdf,.txt,.csv" : docType === "OTHER" ? "*" : ".dcm,.jpg,.jpeg,.png"}
                onChange={e => setFile(e.target.files[0])} />
            </div>
            <button type="submit" className="mv-btn mv-btn-primary w-full mt-2" disabled={actionLoading}>
              {actionLoading ? "Uploading..." : "Submit report"}
            </button>
          </form>
        </Card>
      )}

      <Card>
        {failed ? <p role="alert">Could not load requests. Refresh queue to retry.</p> : loading ? <div className="p-4 text-center text-sm text-gray-500">Loading requests...</div> :
          <table className="mv-table">
            <thead><tr><th>Request ID</th><th>Patient ID</th><th>Test Type</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {requests.map(r => (
                <tr key={r.request_id}>
                  <td className="text-xs mv-font-mono" title={r.request_id}>{r.request_id.slice(0, 8)}...</td>
                  <td className="text-xs mv-font-mono" title={r.patient_id}>{r.patient_id.slice(0, 8)}...</td>
                  <td>{r.test_name}</td>
                  <td>
                    <Pill_ tone={r.status === "REQUESTED" ? "blue" : r.status === "IN_PROGRESS" ? "amber" : "green"}>
                      {r.status}
                    </Pill_>
                  </td>
                  <td>
                    {r.status === "REQUESTED" && (
                      <button className="mv-btn mv-btn-primary text-xs py-1 px-2" disabled={actionLoading || !!uploadingFor} onClick={() => handleStart(r.request_id)}>
                        Start Processing
                      </button>
                    )}
                    {r.status === "IN_PROGRESS" && r.assigned_to_me && (
                      <button className="mv-btn mv-btn-primary text-xs py-1 px-2" disabled={actionLoading || !!uploadingFor} onClick={() => resetUpload(r.request_id)}>
                        Upload Report
                      </button>
                    )}
                    {r.status === "COMPLETED" && <span className="text-xs text-gray-500">Completed</span>}
                  </td>
                </tr>
              ))}
              {requests.length === 0 && <tr><td colSpan="5" className="text-center py-6 text-gray-500">No lab requests found.</td></tr>}
            </tbody>
          </table>
        }
      </Card>
    </div>
  );
};

const BloodBankOverview = () => (
  <div className="space-y-4">
    <SectionHeader icon={LayoutDashboard} title="Blood Bank Overview" desc="Manage hospital blood inventory" />
    <Card>
      <p className="text-sm text-gray-500">Welcome to the Blood Bank portal. View inventory and incoming requests.</p>
    </Card>
  </div>
);

const BloodInventoryView = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const [bloodGroup, setBloodGroup] = useState("O+");
  const [component, setComponent] = useState("WHOLE_BLOOD");
  const [collectionDate, setCollectionDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");

  const fetchInventory = async () => {
    try {
      const data = await bloodBankService.getInventory();
      setInventory(data || []);
    } catch (err) {
      alert("Could not load local records. Refresh to retry.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!collectionDate || !expiryDate) return alert("Dates are required.");
    try {
      await bloodBankService.addUnit({
        blood_group: bloodGroup,
        component: component,
        collection_date: collectionDate,
        expiry_date: expiryDate
      });
      setBloodGroup("O+");
      setComponent("WHOLE_BLOOD");
      setCollectionDate("");
      setExpiryDate("");
      await fetchInventory();
    } catch (err) {
      alert("Failed to add unit. " + (err.response?.data?.detail || ""));
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader icon={Droplet} title="Blood Inventory" desc="Current stock levels and unit registration" action={
        <button className="mv-btn mv-btn-primary text-xs py-1.5 px-3" onClick={() => setAdding(!adding)}>
          {adding ? "Close" : "+ Add Unit"}
        </button>
      } />

      {adding && (
        <Card className="mb-4">
          <form onSubmit={handleAdd} className="space-y-3">
            <h4 className="font-semibold text-sm">Register New Blood Unit</h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-gray-500">BLOOD GROUP</label>
                <select className="mv-input mt-1" value={bloodGroup} onChange={e => setBloodGroup(e.target.value)}>
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">COMPONENT</label>
                <select className="mv-input mt-1" value={component} onChange={e => setComponent(e.target.value)}>
                  {["WHOLE_BLOOD", "PACKED_RBC", "PLASMA", "PLATELETS"].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-gray-500">COLLECTION DATE</label>
                <input type="date" className="mv-input mt-1" required value={collectionDate} onChange={e => setCollectionDate(e.target.value)} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">EXPIRY DATE</label>
                <input type="date" className="mv-input mt-1" required value={expiryDate} onChange={e => setExpiryDate(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="mv-btn mv-btn-primary w-full mt-2">Add Unit to Inventory</button>
          </form>
        </Card>
      )}

      <Card>
        {loading ? <div className="p-4 text-center text-sm text-gray-500">Loading inventory...</div> :
          <table className="mv-table">
            <thead><tr><th>Blood Group</th><th>Component Type</th><th>Available Units</th></tr></thead>
            <tbody>
              {inventory.map((inv, i) => (
                <tr key={i}>
                  <td className="font-semibold text-red-500">{inv.blood_group}</td>
                  <td>{inv.component}</td>
                  <td><Pill_ tone="green">{inv.available_units} {inv.available_units===1?"unit":"units"}</Pill_></td>
                </tr>
              ))}
              {inventory.length === 0 && <tr><td colSpan="3" className="text-center py-6 text-gray-500">Inventory is empty.</td></tr>}
            </tbody>
          </table>
        }
      </Card>
    </div>
  );
};

const PatientBloodRequestsView = ({ currentUser }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [bloodGroup, setBloodGroup] = useState("O+");
  const [component, setComponent] = useState("WHOLE_BLOOD");
  const [units, setUnits] = useState(1);
  const [urgency, setUrgency] = useState("ROUTINE");

  const fetchRequests = async () => {
    try {
      const data = await bloodBankService.getRequests();
      setRequests(data || []); // API scopes patient requests to the signed-in profile.
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [currentUser]);

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await bloodBankService.createRequest({
        blood_group: bloodGroup,
        component: component,
        units_needed: units,
        urgency: urgency
      });
      setBloodGroup("O+");
      setUnits(1);
      await fetchRequests();
    } catch (err) {
      alert("Failed to create blood request.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader icon={Droplet} title="My Blood Requests" desc="Request blood units for upcoming procedures" />

      <Card className="mb-4">
        <h4 className="font-semibold text-sm mb-3">Submit New Request</h4>
        <form onSubmit={handleRequestSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-500">BLOOD GROUP</label>
            <select className="mv-input mt-1" value={bloodGroup} onChange={e => setBloodGroup(e.target.value)}>
              {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map(bg => <option key={bg} value={bg}>{bg}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500">COMPONENT</label>
            <select className="mv-input mt-1" value={component} onChange={e => setComponent(e.target.value)}>
              {["WHOLE_BLOOD", "PACKED_RBC", "PLATELETS", "PLASMA"].map(c => <option key={c} value={c}>{c.replace("_", " ")}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500">UNITS NEEDED</label>
            <input type="number" min="1" max="20" className="mv-input mt-1" required value={units} onChange={e => setUnits(Number(e.target.value))} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500">URGENCY</label>
            <select className="mv-input mt-1" value={urgency} onChange={e => setUrgency(e.target.value)}>
              {["ROUTINE", "URGENT", "EMERGENCY"].map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div className="md:col-span-4 flex justify-end">
            <button type="submit" className="mv-btn mv-btn-primary" disabled={actionLoading}>Submit Request</button>
          </div>
        </form>
      </Card>

      <Card>
        {loading ? <div className="p-4 text-center text-sm text-gray-500">Loading requests...</div> :
          <table className="mv-table">
            <thead><tr><th>Req ID</th><th>Blood Group</th><th>Component</th><th>Units</th><th>Urgency</th><th>Status</th></tr></thead>
            <tbody>
              {requests.map(r => (
                <tr key={r.request_id}>
                  <td className="text-xs mv-font-mono" title={r.request_id}>{r.request_id.slice(0, 8)}...</td>
                  <td className="font-semibold text-red-500">{r.blood_group}</td>
                  <td>{r.component}</td>
                  <td>{r.units_needed}</td>
                  <td><Pill_ tone={r.urgency === "EMERGENCY" ? "red" : r.urgency === "URGENT" ? "amber" : "blue"}>{r.urgency}</Pill_></td>
                  <td><Pill_ tone={r.status === "PENDING" ? "amber" : r.status === "FULFILLED" ? "green" : "red"}>{r.status}</Pill_></td>
                </tr>
              ))}
              {requests.length === 0 && <tr><td colSpan="6" className="text-center py-6 text-gray-500">No requests found.</td></tr>}
            </tbody>
          </table>
        }
      </Card>
    </div>
  );
};

const DoctorBloodRequestsView = ({ currentUser }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [patientId, setPatientId] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [component, setComponent] = useState("WHOLE_BLOOD");
  const [units, setUnits] = useState(1);
  const [urgency, setUrgency] = useState("ROUTINE");

  const fetchRequests = async () => {
    try {
      const data = await bloodBankService.getRequests();
      setRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [currentUser]);

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await bloodBankService.createRequest({
        patient_id: patientId,
        blood_group: bloodGroup,
        component: component,
        units_needed: units,
        urgency: urgency
      });
      setBloodGroup("O+");
      setUnits(1);
      setPatientId("");
      await fetchRequests();
    } catch (err) {
      alert("Failed to create blood request.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader icon={Droplet} title="Blood Requests" desc="Request blood units for your patients" />

      <Card className="mb-4">
        <h4 className="font-semibold text-sm mb-3">Submit New Request</h4>
        <form onSubmit={handleRequestSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div>
            <label className="text-xs font-semibold text-gray-500">PATIENT ID</label>
            <input className="mv-input mt-1" required value={patientId} onChange={e => setPatientId(e.target.value)} placeholder="Patient ID" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500">BLOOD GROUP</label>
            <select className="mv-input mt-1" value={bloodGroup} onChange={e => setBloodGroup(e.target.value)}>
              {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500">COMPONENT</label>
            <select className="mv-input mt-1" value={component} onChange={e => setComponent(e.target.value)}>
              <option value="WHOLE_BLOOD">Whole Blood</option>
              <option value="PACKED_RBC">Packed RBCs</option>
              <option value="PLASMA">Plasma</option>
              <option value="PLATELETS">Platelets</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500">UNITS</label>
            <input type="number" min="1" max="20" className="mv-input mt-1" required value={units} onChange={e => setUnits(parseInt(e.target.value))} />
          </div>
          <div className="flex items-end">
            <button type="submit" className="mv-btn mv-btn-primary w-full h-10" disabled={actionLoading}>Submit Request</button>
          </div>
        </form>
      </Card>

      <Card>
        {loading ? <div className="p-4 text-center text-sm text-gray-500">Loading requests...</div> :
          <table className="mv-table">
            <thead><tr><th>Req ID</th><th>Patient</th><th>Blood Group</th><th>Component</th><th>Units</th><th>Status</th></tr></thead>
            <tbody>
              {requests.map(r => (
                <tr key={r.request_id}>
                  <td className="text-xs mv-font-mono" title={r.request_id}>{r.request_id.slice(0, 8)}...</td>
                  <td className="text-xs mv-font-mono">{r.patient_id.slice(0, 8)}...</td>
                  <td className="font-semibold text-red-500">{r.blood_group}</td>
                  <td>{r.component}</td>
                  <td>{r.units_needed}</td>
                  <td><Pill_ tone={r.status === "PENDING" ? "amber" : r.status === "FULFILLED" ? "green" : "red"}>{r.status}</Pill_></td>
                </tr>
              ))}
              {requests.length === 0 && <tr><td colSpan="6" className="text-center py-6 text-gray-500">No requests found.</td></tr>}
            </tbody>
          </table>
        }
      </Card>
    </div>
  );
};

const BloodRequestsView = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectingFor, setRejectingFor] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const fetchRequests = async () => {
    try {
      const data = await bloodBankService.getRequests();
      setRequests(data || []);
    } catch (err) {
      alert("Could not load local records. Refresh to retry.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleFulfill = async (id) => {
    setActionLoading(true);
    try {
      await bloodBankService.fulfillRequest(id);
      await fetchRequests();
    } catch (err) {
      alert("Failed to fulfill request. " + (err.response?.data?.detail || ""));
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e, broadcast = false) => {
    e.preventDefault();
    if (!broadcast && (rejectReason.trim().length < 5 || rejectReason.length>500)) return alert("Enter a reason of 5–500 characters.");
    setActionLoading(true);
    try {
      if (broadcast) {
        await bloodBankService.rejectAndBroadcastRequest(rejectingFor);
      } else {
        await bloodBankService.rejectRequest(rejectingFor, rejectReason);
      }
      setRejectingFor(null);
      setRejectReason("");
      await fetchRequests();
    } catch (err) {
      alert("Failed to reject request.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader icon={Activity} title="Blood Requests" desc="Incoming requests for blood units" />

      {rejectingFor && (
        <Card className="mb-4 border-red-200 bg-red-50/30">
          <div className="flex justify-between items-center mb-2">
            <h4 className="font-semibold text-sm text-red-700">Reject Request</h4>
            <button className="text-xs text-gray-500 hover:text-gray-700" onClick={() => setRejectingFor(null)}>Cancel</button>
          </div>
          <form className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-gray-500">REASON FOR REJECTION</label>
              <input className="mv-input mt-1 border-red-200 focus:border-red-500" required value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="e.g. Insufficient stock" />
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-2">
              <button type="button" onClick={(e) => handleRejectSubmit(e, false)} className="mv-btn mv-btn-danger flex-1" disabled={actionLoading}>Confirm Rejection</button>
              <button type="button" onClick={(e) => handleRejectSubmit(e, true)} className="mv-btn flex-1" style={{ background: "rgba(229,72,77,0.9)", color: "#fff" }} disabled={actionLoading}>Reject & request shortage alert (15-minute cooldown)</button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        {loading ? <div className="p-4 text-center text-sm text-gray-500">Loading requests...</div> :
          <table className="mv-table">
            <thead><tr><th>Req ID</th><th>Patient</th><th>Blood Group</th><th>Component</th><th>Units</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {requests.map(r => (
                <tr key={r.request_id}>
                  <td className="text-xs mv-font-mono" title={r.request_id}>{r.request_id.slice(0, 6)}...</td>
                  <td className="text-xs mv-font-mono">{r.patient_id.slice(0, 6)}...</td>
                  <td className="font-semibold text-red-500">{r.blood_group}</td>
                  <td>{r.component}</td>
                  <td>{r.units_needed}</td>
                  <td>
                    <Pill_ tone={r.status === "PENDING" ? "amber" : r.status === "FULFILLED" ? "green" : "red"}>{r.status}</Pill_>
                  </td>
                  <td>
                    {r.status === "PENDING" && (
                      <div className="flex gap-2">
                        <button className="mv-btn mv-btn-primary text-xs py-1 px-2" disabled={actionLoading} onClick={() => handleFulfill(r.request_id)}>Fulfill</button>
                        <button className="mv-btn mv-btn-danger text-xs py-1 px-2" disabled={actionLoading} onClick={() => {setRejectReason("");setRejectingFor(r.request_id)}}>Reject</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {requests.length === 0 && <tr><td colSpan="7" className="text-center py-6 text-gray-500">No requests found.</td></tr>}
            </tbody>
          </table>
        }
      </Card>
    </div>
  );
};

/* ---------------------------------------------------------------------- */
/* VIEW REGISTRY                                                          */
const HospitalAdminOverview = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState("staff");
  const [staff, setStaff] = useState([]);
  const [network, setNetwork] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [staffRes, netRes] = await Promise.all([
          hospitalService.getStaff(),
          hospitalService.getNetwork()
        ]);
        setStaff(staffRes);
        setNetwork(netRes);
      } catch (err) {
        alert("Could not load local records. Refresh to retry.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-4">
      <SectionHeader icon={Building2} title="Hospital Administration" desc={`Manage staff and network for ${currentUser?.hospital_name || 'your hospital'}`} />

      <div className="flex gap-2">
        <button className={`mv-btn text-xs ${activeTab === 'staff' ? 'mv-btn-primary' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`} onClick={() => setActiveTab('staff')}>Hospital Staff</button>
        <button className={`mv-btn text-xs ${activeTab === 'network' ? 'mv-btn-primary' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`} onClick={() => setActiveTab('network')}>Extended Network</button>
      </div>

      <Card>
        {loading ? <div className="p-4 text-center text-sm text-gray-500">Loading records...</div> :
          activeTab === 'staff' ? (
            <table className="mv-table">
              <thead><tr><th>Name</th><th>Role</th><th>Specialty/Dept</th><th>License #</th><th>Status</th></tr></thead>
              <tbody>
                {staff.map(s => (
                  <tr key={s.user_id}>
                    <td className="font-semibold">{s.full_name}</td>
                    <td><Pill_ tone={s.role === "DOCTOR" ? "blue" : "indigo"}>{s.role}</Pill_></td>
                    <td>{s.specialization || s.department || "N/A"}</td>
                    <td className="mv-font-mono text-xs">{s.license_number}</td>
                    <td>{s.verified ? <span className="text-green-500 flex items-center gap-1"><Check size={14} />Verified</span> : <span className="text-amber-500">Pending</span>}</td>
                  </tr>
                ))}
                {staff.length === 0 && <tr><td colSpan="5" className="text-center py-6 text-gray-500">No staff found.</td></tr>}
              </tbody>
            </table>
          ) : (
            <table className="mv-table">
              <thead><tr><th>Organization Name</th><th>Type</th><th>Email</th></tr></thead>
              <tbody>
                {network.map(n => (
                  <tr key={n.user_id}>
                    <td className="font-semibold">{n.name}</td>
                    <td><Pill_ tone={n.type === "Insurer" ? "purple" : "red"}>{n.type}</Pill_></td>
                    <td className="text-gray-500 text-sm">{n.email}</td>
                  </tr>
                ))}
                {network.length === 0 && <tr><td colSpan="3" className="text-center py-6 text-gray-500">No network partners found.</td></tr>}
              </tbody>
            </table>
          )
        }
      </Card>
    </div>
  );
};

/* ---------------------------------------------------------------------- */

const AppointmentsView = ({ currentUser }) => {
  const { data: appointmentData, loading, mutate } = useApi(() => appointmentService.getAppointments(), []);
  const { data: statsData, mutate: refreshStats } = useApi(() => appointmentService.getAppointmentStats(), []);
  const [bookingError, setBookingError] = useState("");
  const { data: doctors, error: doctorError, loading: findingDoctors } = useApi(
    () => currentUser.role === "PATIENT" ? api.get("/appointments/doctors").then(r => r.data) : Promise.resolve([]),
    [currentUser.role]
  );

  const [selected, setSelected] = useState(null);
  const appointments = appointmentData?.appointments || [];
  const stats = statsData || {};

  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    patient_id: '',
    doctor_id: '',
    scheduled_datetime: '',
    duration_minutes: '30',
    appointment_type: 'CONSULTATION',
    title: '',
    description: '',
    location: '',
    is_virtual: false
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    setBookingError("");
    setCreating(true);
    try {
      const appointmentData = {
        ...form,
        scheduled_datetime: new Date(form.scheduled_datetime).toISOString()
      };

      if (currentUser.role === 'PATIENT') {
        appointmentData.patient_id = currentUser.user_id;
      } else if (currentUser.role === 'DOCTOR') {
        appointmentData.doctor_id = currentUser.user_id;
      }

      await appointmentService.createAppointment(appointmentData);
      refreshStats();
      mutate();
      setShowCreate(false);
      setForm({
        patient_id: '',
        doctor_id: '',
        scheduled_datetime: '',
        duration_minutes: '30',
        appointment_type: 'CONSULTATION',
        title: '',
        description: '',
        location: '',
        is_virtual: false
      });
    } catch (err) {
      const detail = err.response?.data?.detail;
      setBookingError(typeof detail === "string" ? detail : detail?.[0]?.msg || "Booking failed. Check the date and details.");
    } finally {
      setCreating(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'SCHEDULED': return 'blue';
      case 'CONFIRMED': return 'green';
      case 'IN_PROGRESS': return 'amber';
      case 'COMPLETED': return 'teal';
      case 'CANCELLED': return 'red';
      default: return 'gray';
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        icon={CalendarClock}
        title="My Appointments"
        desc="Manage your scheduled appointments"
        action={
          <button className="mv-btn mv-btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={14} /> New Appointment
          </button>
        }
      />

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={CalendarClock} label="Upcoming" value={stats.upcoming_this_week || 0} tone="blue" />
        <StatCard icon={Check} label="Completed" value={stats.completed || 0} tone="green" />
        <StatCard icon={Clock} label="Scheduled" value={stats.scheduled || 0} tone="amber" />
        <StatCard icon={X} label="Cancelled" value={stats.cancelled || 0} tone="red" />
      </div>

      {/* Appointments List */}
      <Card>
        {loading ? (
          <p className="text-center py-8 text-gray-400">Loading appointments...</p>
        ) : appointments.length === 0 ? (
          <p className="text-center py-8 text-gray-400">No appointments scheduled.</p>
        ) : (
          <table className="mv-table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>With</th>
                <th>Type</th>
                <th>Status</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((apt) => (
                <tr key={apt.appointment_id}>
                  <td>
                    <div className="text-sm font-medium">
                      {new Date(apt.scheduled_datetime).toLocaleDateString()}
                    </div>
                    <div className="text-xs" style={{ color: "var(--text-dim)" }}>
                      {new Date(apt.scheduled_datetime).toLocaleTimeString()}
                    </div>
                  </td>
                  <td>
                    {currentUser.role === 'PATIENT' ? apt.doctor_name : apt.patient_name}
                  </td>
                  <td>
                    <Pill_ tone="teal">{apt.appointment_type}</Pill_>
                  </td>
                  <td>
                    <Pill_ tone={getStatusColor(apt.status)}>{apt.status}</Pill_>
                  </td>
                  <td>
                    {apt.is_virtual ? (
                      <span className="text-blue-500">Virtual</span>
                    ) : (
                      apt.location || 'TBD'
                    )}
                  </td>
                  <td>
                    <button type="button" className="text-xs text-blue-500 hover:underline"
                      onClick={() => setSelected(apt)} aria-haspopup="dialog">
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {selected && (
        <Modal title="Appointment Details" icon={CalendarClock} onClose={() => setSelected(null)}>
          <div role="dialog" aria-label="Appointment Details" onKeyDown={event => {
            if (event.key === "Escape") setSelected(null);
          }}>
            <dl className="space-y-3 break-words">
              {[
                ["Date & Time", new Date(selected.scheduled_datetime).toLocaleString()],
                [currentUser.role === "PATIENT" ? "Doctor" : "Patient",
                  currentUser.role === "PATIENT" ? selected.doctor_name : selected.patient_name],
                ["Title", selected.title],
                ["Type", selected.appointment_type.replaceAll("_", " ")],
                ["Status", selected.status],
                ["Duration", selected.duration_minutes + " minutes"],
                ["Location", selected.is_virtual ? "Virtual" : selected.location || "TBD"],
                ["Description", selected.description],
              ].map(([label, value]) => value && (
                <div key={label}>
                  <dt className="text-xs" style={{ color: "var(--text-dim)" }}>{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <button type="button" autoFocus className="mv-btn mv-btn-primary mt-4"
              onClick={() => setSelected(null)}>Close</button>
          </div>
        </Modal>
      )}

      {/* Create Appointment Modal */}
      {showCreate && (
        <Modal title="Schedule Appointment" icon={CalendarClock} onClose={() => setShowCreate(false)} wide>
          <form onSubmit={handleCreate} className="space-y-4">
            {bookingError && <p role="alert">{bookingError}</p>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  className="mv-input mv-focusable"
                  placeholder="Routine checkup"
                  value={form.title}
                  onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <select
                  className="mv-input mv-focusable"
                  value={form.appointment_type}
                  onChange={(e) => setForm(prev => ({ ...prev, appointment_type: e.target.value }))}
                >
                  <option value="CONSULTATION">Consultation</option>
                  <option value="FOLLOW_UP">Follow-up</option>
                  <option value="ROUTINE_CHECK">Routine Check</option>
                  <option value="PROCEDURE">Procedure</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Date & Time</label>
                <input
                  type="datetime-local"
                  className="mv-input mv-focusable"
                  value={form.scheduled_datetime}
                  onChange={(e) => setForm(prev => ({ ...prev, scheduled_datetime: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Duration (minutes)</label>
                <select
                  className="mv-input mv-focusable"
                  value={form.duration_minutes}
                  onChange={(e) => setForm(prev => ({ ...prev, duration_minutes: e.target.value }))}
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">1 hour</option>
                </select>
              </div>
            </div>

            {currentUser.role === 'DOCTOR' && (
              <div>
                <label className="block text-sm font-medium mb-1">Patient ID</label>
                <input
                  className="mv-input mv-focusable"
                  placeholder="Patient user ID"
                  value={form.patient_id}
                  onChange={(e) => setForm(prev => ({ ...prev, patient_id: e.target.value }))}
                  required
                />
              </div>
            )}

            {currentUser.role === 'PATIENT' && (
              <div>
                <label className="block text-sm font-medium mb-1">Doctor</label>
                <select className="mv-input mv-focusable" required value={form.doctor_id}
                  onChange={e => setForm(prev => ({ ...prev, doctor_id: e.target.value }))}>
                  <option value="">{findingDoctors ? "Loading doctors..." : doctorError ? "Could not load doctors" : doctors?.length ? "Select a doctor" : "No active doctors available"}</option>
                  {doctors?.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">Location</label>
              <input
                className="mv-input mv-focusable"
                placeholder="Room 101, Clinic A"
                value={form.location}
                onChange={(e) => setForm(prev => ({ ...prev, location: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                className="mv-input mv-focusable"
                rows={3}
                placeholder="Additional notes..."
                value={form.description}
                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="virtual"
                checked={form.is_virtual}
                onChange={(e) => setForm(prev => ({ ...prev, is_virtual: e.target.checked }))}
              />
              <label htmlFor="virtual" className="text-sm">Virtual appointment</label>
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <button type="button" className="mv-btn mv-btn-ghost" onClick={() => setShowCreate(false)}>
                Cancel
              </button>
              <button type="submit" className="mv-btn mv-btn-primary" disabled={creating}>
                {creating ? 'Creating...' : 'Schedule Appointment'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

const VIEWS = {
  patient: {
    overview: PatientOverview, vault: VaultView, appointments: AppointmentsView, prescriptions: PrescriptionsView, medications: MedicationsView,
    allergies: AllergiesView, labs: LabsView, emergency: EmergencyInfoView, ai: AIAssistantView,
    vitals: VitalsHistoryView, "access-requests": AccessRequestsView, "active-consents": ActiveConsentsView, "access-history": AccessHistoryView, fraud: FraudAlertsView,
    vaccinations: VaccinationsView, blood: PatientBloodRequestsView, claims: PatientClaimsView,
  },
  doctor: { overview: DoctorOverview, appointments: AppointmentsView, search: PatientSearchView, prescribe: CreatePrescriptionView, "clinical-ai": ClinicalAIView, history: PatientHistoryView, "care-team": DoctorCareTeamView, blood: DoctorBloodRequestsView },
  nurse: { overview: NurseOverview, meds: MedAdminView, vitals: VitalsManagementView },
  pharmacist: { overview: PharmacyOverview, verify: VerifyView, dispense: DispenseView, interactions: InteractionsView },
  insurer: { overview: InsuranceOverview, claims: ClaimsView, anomalies: AnomaliesView },
  lab: { overview: LabOverview, requests: LabRequestsView },
  blood_bank: { overview: BloodBankOverview, inventory: BloodInventoryView, requests: BloodRequestsView },
  admin: { overview: AdminOverview, "ai-center": AICenterView, security: SecurityCenterView, audit: AuditView, analytics: AnalyticsView, users: UsersView },
  hospital_admin: { overview: HospitalAdminOverview },
};

/* ---------------------------------------------------------------------- */
/* AUTHENTICATION PAGES (Imported: LoginPage, RegisterPage)               */
/* ---------------------------------------------------------------------- */

/* ---------------------------------------------------------------------- */
/* APP SHELL                                                              */
/* ---------------------------------------------------------------------- */

export default function CryptcareApp() {
  const [theme, setTheme] = useState("light");
  const [currentUser, setCurrentUser] = useState(null);
  const [draft, saveDraft] = useState(null);
  const [nav, setNav] = useState("overview");
  const [roleMenu, setRoleMenu] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [loadingApp, setLoadingApp] = useState(true);
  const [authView, setAuthView] = useState("landing"); // "landing" | "login" | "register"
  const [showRegister, setShowRegister] = useState(false);
  const [registeredSuccess, setRegisteredSuccess] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("token")) {
      setAuthView("login");
    }
  }, []);

  useEffect(() => {
    const handleSessionExpired = () => {
      saveDraft(null); setCurrentUser(null);
      setAuthView("landing");
    };
    window.addEventListener('cryptcare:session-expired', handleSessionExpired);
    return () => window.removeEventListener('cryptcare:session-expired', handleSessionExpired);
  }, []);

  useEffect(() => {
    let active = true;
    authService.restoreSession()
      .then(me => { if (active) setCurrentUser(me); })
      .catch(error => {
        if (error.response?.status !== 401) console.warn("Session restore failed:", error.message);
      })
      .finally(() => { if (active) setLoadingApp(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    const updateUnread = async () => {
      try {
        const count = await notificationService.getUnreadCount();
        if (active) setUnreadCount(count);
      } catch (error) {
        console.warn("Notifications load failed:", error.message);
      }
    };
    void updateUnread();
    const interval = setInterval(updateUnread, 15000);
    return () => { active = false; clearInterval(interval); };
  }, [currentUser]);

  if (loadingApp) return <div className="min-h-screen flex items-center justify-center">Loading Secure Vault...</div>;
  if (!currentUser) {
    if (authView === "register" || showRegister) return (
      <RegisterPage
        onRegistered={async (email, password) => {
          try {
            const loginRes = await authService.login(email, password);
            if (loginRes?.access_token) {
              const me = await authService.getMe();
              setCurrentUser(me);
              setNav("overview");
              setShowRegister(false);
              setAuthView("landing");
            } else {
              setShowRegister(false);
              setRegisteredSuccess(true);
              setAuthView("login");
            }
          } catch (e) {
            setShowRegister(false);
            setRegisteredSuccess(true);
            setAuthView("login");
          }
        }}
        onBackToLogin={() => { setShowRegister(false); setRegisteredSuccess(false); setAuthView("login"); }}
        onBackToLanding={() => { setShowRegister(false); setRegisteredSuccess(false); setAuthView("landing"); }}
      />
    );
    if (authView === "login") return (
      <LoginPage
        onLogin={(user) => { setCurrentUser(user); setNav("overview"); setRegisteredSuccess(false); }}
        onShowRegister={() => { setShowRegister(true); setRegisteredSuccess(false); setAuthView("register"); }}
        onBackToLanding={() => { setAuthView("landing"); }}
        registeredSuccess={registeredSuccess}
      />
    );
    return (
      <LandingPage
        onLogin={() => setAuthView("login")}
        onGetStarted={() => setAuthView("register")}
      />
    );
  }

  const role = currentUser.role.toLowerCase();

  const ROLES = [
    { id: "patient", icon: CircleUser },
    { id: "doctor", icon: Stethoscope },
    { id: "nurse", icon: Activity },
    { id: "pharmacist", icon: Pill },
    { id: "lab", icon: FlaskConical },
    { id: "insurer", icon: Building2 },
    { id: "blood_bank", icon: Droplet },
    { id: "admin", icon: ShieldCheck },
    { id: "hospital_admin", icon: Building2 },
  ];

  // Try to find the matching role icon, default to CircleUser
  const baseRoleInfo = ROLES.find(r => r.id === role) || ROLES[0];
  const roleInfo = { ...baseRoleInfo, name: currentUser.full_name, label: currentUser.role };

  const navItems = NAV[role] || NAV["patient"];
  const ViewComp = VIEWS[role]?.[nav] || (() => <div>View not found or not connected yet</div>);

  const switchRole = (id) => { /* Disabled, role is fixed */ };
  const go = (id) => { setNav(id); setSidebarOpen(false); };

  const handleLogout = async () => {
    try {
      await authService.logout();
      setRoleMenu(false); setSidebarOpen(false); setNotificationsOpen(false); setNotifications([]); setUnreadCount(0); setNav("overview");
      saveDraft(null); setCurrentUser(null);
      setAuthView("landing");
    } catch {
      alert("Could not sign out. Please try again.");
    }
  };

  return (
    <div className={`mv-root ${theme}`} style={{ minHeight: "100vh" }}>
      <GlobalStyle />
      <div className="relative z-10 flex" style={{ minHeight: "100vh" }}>

        {/* Sidebar */}
        <aside className={`fixed lg:static z-40 top-0 left-0 h-full lg:h-auto w-[260px] p-4 flex flex-col gap-2 transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
          style={{ background: "var(--panel-solid)", borderRight: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2.5 px-2 py-3 mb-2">
            <img src={cryptcareIcon} alt="CryptCare" className="w-9 h-9 object-contain" />
            <div>
              <div className="mv-font-display font-bold text-sm leading-tight">CryptCare</div>
              <div className="text-[10px] mv-font-mono" style={{ color: "var(--text-faint)" }}>SOVEREIGN RX NETWORK</div>
            </div>
            <button className="lg:hidden ml-auto" onClick={() => setSidebarOpen(false)}><X size={18} /></button>
          </div>

          <div className="text-[10px] font-semibold uppercase tracking-wider px-3 mb-1" style={{ color: "var(--text-faint)" }}>Navigation</div>
          <div className="flex-1 overflow-y-auto mv-scroll space-y-1">
            {navItems.map(item => (
              <div key={item.id} className={`mv-sidebar-item mv-focusable ${nav === item.id ? "active" : ""}`} onClick={() => go(item.id)} tabIndex={0}>
                <item.icon size={16} /> {item.label}
              </div>
            ))}
          </div>

          <div className="mv-glass p-3 rounded-xl mt-2">
            <div className="flex items-center gap-2 mb-1.5"><ShieldCheck size={13} style={{ color: "var(--green)" }} /><span className="text-xs font-semibold">System Secure</span></div>
            <p className="text-[11px]" style={{ color: "var(--text-faint)" }}>All vault shards encrypted · 0 active threats</p>
          </div>
        </aside>

        {sidebarOpen && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

        {/* Main */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Topbar */}
          <header className="sticky top-0 z-20 flex items-center gap-3 px-4 lg:px-6 py-3" style={{ background: "var(--panel-solid)", borderBottom: "1px solid var(--border)" }}>
            <button className="lg:hidden mv-glass p-2 rounded-lg" onClick={() => setSidebarOpen(true)}><LayoutDashboard size={17} /></button>

            <div className="hidden md:flex items-center gap-2 mv-glass px-3 py-2 rounded-xl flex-1 max-w-sm">
              <Search size={14} style={{ color: "var(--text-faint)" }} />
              <input className="bg-transparent outline-none text-sm flex-1" placeholder="Search records, patients, RX IDs…" />
            </div>

            <div className="flex-1 md:flex-none" />

            <div className="hidden sm:flex items-center gap-1.5 mv-chip green"><Lock size={11} /> End-to-End Encrypted</div>

            <button className="mv-glass p-2 rounded-lg mv-focusable" onClick={() => setTheme(t => t === "light" ? "dark" : "light")}>
              {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <div className="relative">
              <button className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:bg-black/5 dark:hover:bg-white/5 relative mv-focusable" onClick={async () => {
                setNotificationsOpen(open => !open);
                if (!notificationsOpen) {
                  const notifs = await notificationService.getAll();
                  setNotifications(notifs || []);
                }
              }}>
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full text-[9px] flex items-center justify-center font-bold text-white" style={{ background: "var(--red)" }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 mv-glass rounded-xl p-3 z-30 shadow-xl" style={{ background: "var(--panel-solid)" }}>
                  <div className="flex items-center justify-between mb-2 pb-2 border-b" style={{ borderColor: "var(--border)" }}>
                    <span className="font-semibold text-sm">Notifications</span>
                    <button className="text-xs text-blue-500" onClick={async () => {
                      try {
                        const { data } = await api.put('/notifications/mark-all-read');
                        setNotifications(n => n.map(x => ({ ...x, is_read: true })));
                        setUnreadCount(data.unread_count);
                      } catch {
                        alert("Could not mark notifications as read. Please try again.");
                      }
                    }}>Mark all read</button>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto mv-scroll">
                    {notifications.map(n => (
                      <div key={n.notification_id} className="flex gap-2 items-start p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                        <div className="mt-0.5">{n.type === "BREAK_GLASS" ? <Siren size={14} className="text-red-500" /> : <Bell size={14} className="text-blue-500" />}</div>
                        <div>
                          <p className="text-xs font-medium" style={{ color: n.is_read ? "var(--text-dim)" : "var(--text)" }}>{n.message}</p>
                          <p className="text-[10px] mt-1" style={{ color: "var(--text-faint)" }}>{new Date(n.created_at).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                    {notifications.length === 0 && <div className="text-center text-xs text-gray-500 py-4">No notifications</div>}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button className="flex items-center gap-2 mv-glass px-2.5 py-1.5 rounded-xl mv-focusable" onClick={() => setRoleMenu(m => !m)}>
                <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, var(--teal), var(--blue))" }}>
                  <roleInfo.icon size={14} color="#fff" />
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-semibold leading-tight">{roleInfo.name}</div>
                  <div className="text-[10px] leading-tight" style={{ color: "var(--text-faint)" }}>{roleInfo.label}</div>
                </div>
                <ChevronDown size={14} />
              </button>
              {roleMenu && (
                <div className="absolute right-0 top-full mt-2 w-64 mv-glass rounded-xl p-2 z-30" style={{ background: "var(--panel-solid)" }}>
                  <div className="text-[10px] font-semibold uppercase px-2 py-1" style={{ color: "var(--text-faint)" }}>Account</div>
                  <div className="p-2 text-xs text-center text-gray-500">Logged in as {currentUser.email}</div>
                  <div className="border-t my-1" style={{ borderColor: "var(--border)" }} />
                  <div className="mv-sidebar-item" onClick={handleLogout}><LogOut size={15} /> Sign out</div>
                </div>
              )}
            </div>
          </header>

          {/* Content */}
          <main className="flex-1 p-4 lg:p-6 max-w-[1400px] w-full mx-auto">
            <div className="mb-4">
              <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-faint)" }}>
                <span>{roleInfo.label}</span><ChevronRight size={12} />
                <span style={{ color: "var(--text)" }}>{navItems.find(n => n.id === nav)?.label}</span>
              </div>
            </div>
            <ViewComp go={go} currentUser={currentUser} {...(role==="doctor" && nav==="prescribe" ? {draft,saveDraft}: {})} />
          </main>
        </div>
      </div>
    </div>
  );
}
