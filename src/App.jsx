import React, { useState, useRef, useEffect } from "react";
import { Plus, X, RefreshCw, Pencil, Check, ChevronRight, ChevronDown, ArrowUp, Trash2 } from "lucide-react";

const PALETTE = ["#4DB6A4", "#E0B341", "#D08AB0", "#93C47D", "#94A6EC", "#E0875E"];
const soft = (hex) => hex + "1F";

const INITIAL_ROLES = [
  { id: "designer", name: "디자이너", concerns: "사용자 흐름, 일관성, 인터랙션 의도", tag: "#D08AB0" },
  { id: "frontend", name: "프론트엔드", concerns: "화면 구현, 레이아웃, 컴포넌트 영향, 반응형", tag: "#4DB6A4" },
  { id: "backend", name: "백엔드", concerns: "데이터·API 영향 여부, 스키마, 연동 범위", tag: "#94A6EC" },
  { id: "pm", name: "PM", concerns: "일정 영향, UX 변화, 우선순위, 릴리즈 리스크", tag: "#E0B341" },
  { id: "qa", name: "QA", concerns: "테스트 케이스, 회귀 위험, 재현 경로", tag: "#93C47D" },
  { id: "marketer", name: "마케터", concerns: "사용자 가치, 메시징, 출시 타이밍", tag: "#E0875E" },
];

const FONTS = `@import url("https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css");`;

/* ──────────────────────────────────────────────────────────────
   데모(목업) 변환기 — 실제 API를 호출하지 않습니다.
   배포 시 요금이 발생하지 않도록, 직군별로 미리 작성한 예시 응답을
   약간의 지연과 함께 반환합니다. 인터랙션 흐름은 실제와 동일합니다.
   (실제 LLM 변환을 붙이려면 이 함수만 fetch 호출로 교체하면 됩니다.)
─────────────────────────────────────────────────────────────── */
const DEMO = {
  designer: [
    { label: "사용자 흐름", detail: "이 변경이 사용자가 화면을 훑고 행동하는 순서를 바꾸는지, 기존 동선과 자연스럽게 이어지는지 봐야 합니다." },
    { label: "일관성", detail: "다른 화면의 같은 패턴과 어긋나지 않는지 확인이 필요합니다. 예외가 생기면 규칙으로 정리하는 게 좋습니다." },
    { label: "인터랙션 의도", detail: "이 변화로 사용자가 받게 될 느낌과 기대가 원래 의도와 맞는지 점검합니다." },
  ],
  frontend: [
    { label: "화면 구현", detail: "기존 컴포넌트로 흡수 가능한지, 아니면 마크업·스타일 구조 변경이 필요한지에 따라 작업량이 달라집니다." },
    { label: "레이아웃", detail: "주변 요소의 배치나 정렬에 영향을 주는지, 고정/플로팅 처리 방식이 무엇인지 확인이 필요합니다." },
    { label: "반응형", detail: "작은 화면·태블릿에서 새 위치가 콘텐츠와 겹치거나 스크롤 영역을 침범하지 않는지 점검해야 합니다." },
    { label: "컴포넌트 영향", detail: "이 요소가 공통 컴포넌트라면 다른 화면에도 함께 반영되는지 살펴야 합니다." },
  ],
  backend: [
    { label: "API 영향 여부", detail: "화면 표시 위치만 바뀌는 변경이라면 서버 응답·엔드포인트에는 영향이 없을 가능성이 높습니다. 먼저 이 점을 확인합니다." },
    { label: "데이터", detail: "버튼 동작에 새 데이터나 상태 저장이 필요한지, 아니면 기존 데이터로 충분한지 구분이 필요합니다." },
    { label: "연동 범위", detail: "동작이 외부 연동·이벤트 로깅과 엮여 있다면 그 경로에 변경이 필요한지 확인합니다." },
  ],
  pm: [
    { label: "일정 영향", detail: "이번 스프린트에 흡수 가능한 규모인지, 다른 작업의 우선순위를 밀어내는지 가늠이 필요합니다." },
    { label: "UX 변화", detail: "사용자가 체감하는 변화의 크기와, 그로 인해 기대되는 지표 개선을 함께 봐야 합니다." },
    { label: "릴리즈 리스크", detail: "되돌리기 쉬운 변경인지, 배포 후 모니터링이 필요한 변경인지 구분해 두면 안전합니다." },
  ],
  qa: [
    { label: "테스트 케이스", detail: "정상 흐름 외에 빈 값·긴 값·예외 입력에서의 동작까지 확인 항목으로 잡아야 합니다." },
    { label: "회귀 위험", detail: "이 변경이 기존에 잘 동작하던 화면에 영향을 주는지, 회귀 테스트 범위를 정해야 합니다." },
    { label: "재현 경로", detail: "이슈가 생겼을 때 재현할 수 있도록 전제 조건과 단계를 명확히 기록해 두면 좋습니다." },
  ],
  marketer: [
    { label: "사용자 가치", detail: "이 변경이 사용자에게 주는 실질적 이점을 한 문장으로 말할 수 있어야 메시징이 쉬워집니다." },
    { label: "메시징", detail: "변화를 어떻게 표현하면 오해 없이 가치가 전달될지, 톤과 표현을 맞춰야 합니다." },
    { label: "출시 타이밍", detail: "다른 일정·캠페인과 겹치지 않는지, 알릴 만한 변화인지 판단이 필요합니다." },
  ],
};

function delay(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function translate(content, subject, target) {
  await delay(650 + Math.random() * 500);
  const snippet = content.trim().length > 26 ? content.trim().slice(0, 26) + "…" : content.trim();
  const headline = `${subject.name}가 공유한 "${snippet}" — ${target.name} 관점 요약`;
  let points = DEMO[target.id];
  if (!points) {
    points = target.concerns.split(/[,，]/).map((s) => s.trim()).filter(Boolean).slice(0, 4)
      .map((l) => ({ label: l, detail: `${l} 관점에서 이 작업을 검토했을 때 가장 먼저 확인할 부분입니다.` }));
  }
  return { headline, points };
}

function RoleDropdown({ roles, subjectId, onSelect }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const subject = roles.find((r) => r.id === subjectId);
  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button className="role-trigger" onClick={() => setOpen((o) => !o)}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: subject.tag }} />
        {subject.name}
        <ChevronDown size={14} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .15s", opacity: 0.6 }} />
      </button>
      {open && (
        <div className="role-menu">
          <div style={{ fontSize: 11, color: "var(--dim)", padding: "4px 10px 6px" }}>나는…</div>
          {roles.map((r) => (
            <div key={r.id} className="role-item" data-active={r.id === subjectId}
              onClick={() => { onSelect(r.id); setOpen(false); }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: r.tag }} />
              {r.name}
              {r.id === subjectId && <Check size={13} style={{ marginLeft: "auto", opacity: 0.7 }} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [roles, setRoles] = useState(INITIAL_ROLES);
  const [subjectId, setSubjectId] = useState("designer");
  const [content, setContent] = useState("");
  const [started, setStarted] = useState(false);
  const [panels, setPanels] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newConcerns, setNewConcerns] = useState("");

  const subject = roles.find((r) => r.id === subjectId);
  const targets = roles.filter((r) => r.id !== subjectId);
  const openIds = Object.keys(panels).filter((id) => panels[id]);
  const dirty = openIds.some((id) => panels[id]?.status === "done" && panels[id]?.basedOn !== content);
  const canGenerate = content.trim().length > 0;

  function submitEntry() { if (canGenerate) setStarted(true); }
  function changeSubject(id) { setSubjectId(id); setPanels({}); }
  async function runLens(role) {
    setPanels((p) => ({ ...p, [role.id]: { status: "loading", basedOn: content } }));
    try {
      const data = await translate(content, subject, role);
      setPanels((p) => ({ ...p, [role.id]: { status: "done", data, basedOn: content } }));
    } catch { setPanels((p) => ({ ...p, [role.id]: { status: "error", basedOn: content } })); }
  }
  function toggleLens(role) { if (panels[role.id]) closePanel(role.id); else if (canGenerate) runLens(role); }
  function closePanel(id) { setPanels((p) => { const n = { ...p }; delete n[id]; return n; }); }
  async function regenerateAll() { for (const id of openIds) { const r = roles.find((x) => x.id === id); if (r) await runLens(r); } }
  function saveConcerns(id) { setRoles((rs) => rs.map((r) => (r.id === id ? { ...r, concerns: draft } : r))); setEditingId(null); }
  function removeRole(id) {
    setRoles((rs) => rs.filter((r) => r.id !== id));
    setPanels((p) => { const n = { ...p }; delete n[id]; return n; });
    setEditingId(null);
  }
  function addRole() {
    if (!newName.trim()) return;
    const color = PALETTE[roles.length % PALETTE.length];
    setRoles((rs) => [...rs, { id: "r" + Date.now(), name: newName.trim(), concerns: newConcerns.trim() || "핵심 관심사", tag: color }]);
    setNewName(""); setNewConcerns(""); setAdding(false);
  }

  const ambient = (
    <>
      <div className="bg-fixed" />
      <div className="glow glow-1" />
      <div className="glow glow-2" />
    </>
  );

  const demoBadge = (
    <span className="badge" style={{ background: "rgba(255,255,255,.05)", color: "var(--dim)", border: "1px solid var(--border)" }}>
      데모 모드 · 응답은 예시입니다
    </span>
  );

  const styleBlock = (
    <>
      <style>{FONTS}</style>
      <style>{`
        html, body, #root { margin:0; background:#08080A; }
        .lens-root {
          --bg:#08080A; --card:#121214; --popover:#1A1A1D; --muted:#1B1B1F;
          --border:#26262A; --fg:#F4F4F5; --mfg:#9C9CA3; --dim:#6B6B72;
          --ring:rgba(148,166,236,.28); --ring-solid:#3b3b42;
          color:var(--fg); min-height:100vh; width:100%;
          font-family:'Pretendard Variable', Pretendard, -apple-system, sans-serif;
          -webkit-font-smoothing:antialiased; position:relative; overflow-x:hidden;
        }
        .lens-root * { box-sizing:border-box; }
        .bg-fixed { position:fixed; inset:0; background:#08080A; z-index:0; pointer-events:none; }
        .glow { position:fixed; pointer-events:none; z-index:0; will-change:transform,opacity; }
        .glow-1 { width:72vw; height:62vh; left:50%; top:42%; background:radial-gradient(ellipse at center, rgba(66,92,184,.24), rgba(66,92,184,.06) 42%, transparent 70%); filter:blur(34px); animation:drift1 19s ease-in-out infinite alternate; }
        .glow-2 { width:52vw; height:48vh; left:56%; top:34%; background:radial-gradient(ellipse at center, rgba(126,86,176,.16), transparent 66%); filter:blur(44px); animation:drift2 26s ease-in-out infinite alternate; }
        @keyframes drift1 { 0%{transform:translate(-58%,-54%) scale(1);opacity:.8;} 50%{transform:translate(-44%,-46%) scale(1.14);opacity:1;} 100%{transform:translate(-54%,-60%) scale(1.04);opacity:.86;} }
        @keyframes drift2 { 0%{transform:translate(-38%,-40%) scale(1.12);opacity:.7;} 50%{transform:translate(-58%,-52%) scale(1);opacity:.95;} 100%{transform:translate(-46%,-44%) scale(1.08);opacity:.78;} }
        @media (prefers-reduced-motion: reduce) { .glow-1, .glow-2 { animation:none; } }
        .content { position:relative; z-index:2; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px);} to{opacity:1;transform:none;} }
        @keyframes fadeIn { from{opacity:0;} to{opacity:1;} }
        @keyframes shimmer { 0%{background-position:-200px 0;} 100%{background-position:200px 0;} }
        .skel { background:linear-gradient(90deg,#1B1B1F 0,#29292e 80px,#1B1B1F 160px); background-size:400px 100%; animation:shimmer 1.1s infinite linear; border-radius:6px; }
        .panel { animation:fadeUp .35s ease both; }
        .card { background:var(--card); border:1px solid var(--border); border-radius:14px; }
        .label { font-size:13px; font-weight:500; color:var(--mfg); }
        .desc { font-size:13px; color:var(--mfg); line-height:1.5; }
        .btn { display:inline-flex; align-items:center; justify-content:center; gap:7px; height:36px; padding:0 16px; border-radius:9px; font-size:14px; font-weight:500; cursor:pointer; transition:background .15s,border-color .15s,box-shadow .15s,transform .1s; border:1px solid transparent; white-space:nowrap; }
        .btn:focus-visible { outline:none; box-shadow:0 0 0 3px var(--ring); }
        .btn:active { transform:translateY(.5px); }
        .btn-default { background:var(--fg); color:#18181B; }
        .btn-default:hover { background:#e4e4e7; }
        .btn-outline { background:transparent; border-color:var(--border); color:var(--fg); }
        .btn-outline:hover { background:var(--muted); }
        .btn-ghost { background:transparent; color:var(--mfg); }
        .btn-ghost:hover { background:var(--muted); color:var(--fg); }
        .btn-danger { background:transparent; border-color:#5A2A28; color:#E5705B; }
        .btn-danger:hover { background:rgba(229,112,91,.12); }
        .btn-sm { height:32px; padding:0 12px; font-size:13px; }
        .btn-icon { width:30px; height:30px; padding:0; border-radius:8px; }
        .role-trigger { display:inline-flex; align-items:center; gap:7px; height:34px; padding:0 12px; border-radius:18px; font-size:13.5px; font-weight:500; cursor:pointer; color:var(--fg); border:1px solid var(--border); background:rgba(18,18,20,.6); backdrop-filter:blur(8px); transition:background .15s,border-color .15s; }
        .role-trigger:hover { background:var(--muted); }
        .role-menu { position:absolute; z-index:40; top:calc(100% + 6px); right:0; min-width:170px; background:var(--popover); border:1px solid var(--border); border-radius:12px; padding:5px; box-shadow:0 16px 44px rgba(0,0,0,.6); animation:fadeIn .12s ease; }
        .role-item { display:flex; align-items:center; gap:9px; padding:8px 10px; border-radius:8px; font-size:13.5px; color:var(--mfg); cursor:pointer; transition:background .12s,color .12s; }
        .role-item:hover { background:var(--muted); color:var(--fg); }
        .role-item[data-active="true"] { color:var(--fg); font-weight:600; }
        .pill { display:flex; align-items:center; gap:10px; background:rgba(22,22,25,.82); backdrop-filter:blur(10px); border:1px solid #2c2c31; border-radius:26px; padding:8px 8px 8px 18px; box-shadow:0 10px 50px rgba(0,0,0,.5); transition:border-color .2s; }
        .pill:focus-within { border-color:#3d3d44; }
        .lens-chip { display:flex; align-items:center; gap:10px; padding:9px 11px 9px 13px; border-radius:11px; border:1px solid var(--border); background:var(--card); min-width:148px; cursor:pointer; transition:border-color .15s,background .15s,opacity .15s,transform .1s; }
        .lens-chip:hover { border-color:#3a3a40; }
        .lens-chip:active { transform:translateY(.5px); }
        .lens-chip[data-disabled="true"] { opacity:.4; cursor:not-allowed; }
        .lens-chip[data-disabled="true"]:hover { border-color:var(--border); }
        .inp { display:flex; width:100%; border-radius:9px; border:1px solid var(--border); background:transparent; padding:8px 11px; font-size:13.5px; color:var(--fg); transition:border-color .15s,box-shadow .15s; font-family:inherit; }
        .inp::placeholder { color:var(--dim); }
        .inp:focus { outline:none; border-color:var(--ring-solid); box-shadow:0 0 0 3px var(--ring); }
        .badge { display:inline-flex; align-items:center; gap:5px; border-radius:6px; padding:2px 9px; font-size:12px; font-weight:600; }
        textarea { font-family:inherit; }
      `}</style>
    </>
  );

  if (!started) {
    return (
      <div className="lens-root">
        {styleBlock}
        {ambient}
        <div className="content" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px" }}>
          <h1 style={{ fontSize: 30, fontWeight: 500, margin: "0 0 30px", letterSpacing: "-0.02em", color: "#EDEDF0" }}>무엇을 공유해 볼까요?</h1>
          <div className="pill" style={{ width: "min(680px, 92vw)" }}>
            <textarea autoFocus rows={1} value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submitEntry(); } }}
              placeholder="공유할 작업이나 변경사항을 적어보세요"
              style={{ flex: 1, border: "none", outline: "none", resize: "none", background: "transparent", fontSize: 16, lineHeight: 1.5, color: "var(--fg)", maxHeight: 120 }} />
            <RoleDropdown roles={roles} subjectId={subjectId} onSelect={setSubjectId} />
            <button className="btn btn-icon" style={{ width: 36, height: 36, borderRadius: "50%", background: canGenerate ? "var(--fg)" : "#2a2a2e", color: canGenerate ? "#18181B" : "var(--dim)" }}
              disabled={!canGenerate} onClick={submitEntry} title="시작"><ArrowUp size={18} /></button>
          </div>
          <p style={{ marginTop: 18, fontSize: 13, color: "var(--dim)", textAlign: "center" }}>
            <span style={{ color: subject.tag }}>{subject.name}</span>의 작업을 적으면, 상대 직군의 눈높이로 옮겨드려요.
          </p>
          <div style={{ marginTop: 20 }}>{demoBadge}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="lens-root">
      {styleBlock}
      {ambient}
      <div className="content" style={{ maxWidth: 1040, margin: "0 auto", padding: "30px 28px 90px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 30 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em" }}>렌즈<span style={{ color: "var(--dim)" }}>.</span></div>
            {demoBadge}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span className="desc" style={{ fontSize: 12.5 }}>나는</span>
            <RoleDropdown roles={roles} subjectId={subjectId} onSelect={changeSubject} />
          </div>
        </div>

        <section style={{ marginBottom: 30 }}>
          <div className="label" style={{ marginBottom: 9 }}>내 작업 · 한 번만 입력합니다</div>
          <div className="card" style={{ padding: "15px 18px", borderColor: dirty ? "#E0B341" : undefined, transition: "border-color .2s" }}>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={2} placeholder="공유할 작업/변경사항"
              style={{ width: "100%", border: "none", resize: "vertical", background: "transparent", fontSize: 16, lineHeight: 1.55, color: "var(--fg)", outline: "none" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6, fontSize: 12.5, color: "var(--dim)" }}>
              <span>{content.length}자</span>
              {dirty && <span style={{ color: "#E0B341" }}>원본이 바뀜 — 갱신 필요</span>}
            </div>
          </div>
        </section>

        <section style={{ marginBottom: 20 }}>
          <div style={{ marginBottom: 11 }}>
            <span className="label" style={{ color: "var(--fg)", fontWeight: 500 }}>대상 렌즈</span>
            <span className="desc" style={{ marginLeft: 8 }}>{canGenerate ? "누구에게 설명할까요" : "먼저 작업을 입력하면 렌즈가 켜집니다"}</span>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {targets.map((l) => {
              const active = !!panels[l.id];
              const disabled = !active && !canGenerate;
              return (
                <div key={l.id} style={{ position: "relative" }}>
                  <div className="lens-chip" data-disabled={disabled} onClick={() => !disabled && toggleLens(l)}
                    style={{ borderColor: active ? l.tag : undefined, background: active ? soft(l.tag) : undefined }}>
                    <span style={{ width: 9, height: 9, borderRadius: 2, background: l.tag, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{l.name}</div>
                      <div style={{ fontSize: 11, color: "var(--dim)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 152 }}>{l.concerns}</div>
                    </div>
                    {active ? (
                      <button className="btn btn-ghost btn-icon" style={{ width: 26, height: 26 }} title="닫기" onClick={(e) => { e.stopPropagation(); closePanel(l.id); }}><X size={14} /></button>
                    ) : (
                      <button className="btn btn-ghost btn-icon" style={{ width: 26, height: 26 }} title="관심사 편집" onClick={(e) => { e.stopPropagation(); setEditingId(editingId === l.id ? null : l.id); setDraft(l.concerns); }}><Pencil size={13} /></button>
                    )}
                  </div>
                  {editingId === l.id && (
                    <div className="card" style={{ position: "absolute", zIndex: 20, top: "calc(100% + 6px)", left: 0, width: 288, background: "var(--popover)", padding: 13, boxShadow: "0 16px 44px rgba(0,0,0,.6)" }}>
                      <div className="desc" style={{ marginBottom: 7 }}>이 렌즈의 관심사 · 한 번 정의하면 모든 주체가 재사용</div>
                      <textarea className="inp" value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} style={{ resize: "vertical" }} />
                      <div style={{ display: "flex", gap: 6, marginTop: 9 }}>
                        <button className="btn btn-default btn-sm" style={{ flex: 1 }} onClick={() => saveConcerns(l.id)}><Check size={14} /> 저장</button>
                        {roles.length > 2 && (
                          <button className="btn btn-danger btn-sm" title="이 직군 삭제" onClick={() => removeRole(l.id)}><Trash2 size={14} /></button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {!adding ? (
              <button className="btn btn-outline" style={{ borderStyle: "dashed", color: "var(--mfg)", height: "auto", minHeight: 60 }} onClick={() => setAdding(true)}><Plus size={15} /> 직군</button>
            ) : (
              <div className="card" style={{ display: "flex", flexDirection: "column", gap: 7, padding: 12, width: 248 }}>
                <input autoFocus className="inp" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="직군 이름 (예: 데이터분석가)" />
                <input className="inp" value={newConcerns} onChange={(e) => setNewConcerns(e.target.value)} placeholder="관심사 (쉼표로 구분)" />
                <div style={{ display: "flex", gap: 6 }}>
                  <button className="btn btn-default btn-sm" style={{ flex: 1 }} onClick={addRole}>추가</button>
                  <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => setAdding(false)}>취소</button>
                </div>
              </div>
            )}
          </div>
        </section>

        {dirty && (
          <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 16px", marginBottom: 22, borderColor: "#E0B34155", background: soft("#E0B341") }}>
            <span style={{ fontSize: 13.5, color: "#E0B341" }}>원본이 바뀌었어요. 모든 직군 버전이 어긋나지 않게 한 번에 갱신합니다.</span>
            <button className="btn btn-default btn-sm" style={{ flex: "0 0 auto" }} onClick={regenerateAll}><RefreshCw size={14} /> 모두 갱신</button>
          </div>
        )}

        <section style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          {openIds.length === 0 && (
            <div style={{ width: "100%", textAlign: "center", padding: "60px 24px", color: "var(--dim)", fontSize: 14 }}>
              위 대상 렌즈를 누르면, <span style={{ color: "var(--mfg)" }}>{subject.name}</span>의 같은 작업이 그 직군의 언어로 변환되어 나란히 쌓입니다.
            </div>
          )}
          {openIds.map((id) => {
            const lens = roles.find((l) => l.id === id);
            const panel = panels[id];
            if (!lens) return null;
            const stale = panel.status === "done" && panel.basedOn !== content;
            return (
              <div key={id} className="card panel" style={{ flex: "1 1 300px", minWidth: 280, overflow: "hidden", opacity: stale ? 0.5 : 1, borderColor: stale ? "var(--border)" : lens.tag + "55", transition: "opacity .2s,border-color .2s" }}>
                <div style={{ padding: "11px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", background: soft(lens.tag), borderBottom: `1px solid ${lens.tag}2E` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, color: lens.tag }}>
                    <span style={{ color: "var(--dim)", fontWeight: 400 }}>{subject.name}</span>
                    <ChevronRight size={13} />
                    <span>{lens.name}</span>
                  </div>
                  <div style={{ display: "flex", gap: 2 }}>
                    <button className="btn btn-ghost btn-icon" style={{ color: lens.tag }} title="다시 생성" onClick={() => runLens(lens)}><RefreshCw size={14} /></button>
                    <button className="btn btn-ghost btn-icon" title="닫기" onClick={() => closePanel(id)}><X size={15} /></button>
                  </div>
                </div>
                <div style={{ padding: "15px 16px 18px" }}>
                  {panel.status === "loading" && (
                    <div>
                      <div className="skel" style={{ height: 16, width: "85%", marginBottom: 14 }} />
                      <div className="skel" style={{ height: 12, width: "100%", marginBottom: 8 }} />
                      <div className="skel" style={{ height: 12, width: "70%" }} />
                    </div>
                  )}
                  {panel.status === "error" && <div style={{ fontSize: 13.5, color: "#E0B341" }}>변환 실패. 새로고침으로 다시 시도하세요.</div>}
                  {panel.status === "done" && panel.data && (
                    <div>
                      <p style={{ margin: "0 0 14px", fontSize: 15.5, lineHeight: 1.5, fontWeight: 600, letterSpacing: "-0.01em" }}>{panel.data.headline}</p>
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {(panel.data.points || []).map((pt, i) => (
                          <div key={i}>
                            <span className="badge" style={{ background: soft(lens.tag), color: lens.tag }}>{pt.label}</span>
                            <div style={{ fontSize: 13.5, lineHeight: 1.55, color: "var(--mfg)", marginTop: 5 }}>{pt.detail}</div>
                          </div>
                        ))}
                      </div>
                      {stale && <div style={{ marginTop: 12, fontSize: 12, color: "#E0B341" }}>원본 수정 전 기준입니다. 갱신하면 최신 원본을 반영합니다.</div>}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
