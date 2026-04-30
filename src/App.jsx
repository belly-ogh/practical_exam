import { useState, useEffect } from "react";

/* ═══════════════════════════════════════════════════════════════
   DESIGN TOKENS
═══════════════════════════════════════════════════════════════ */
const C = {
  bg:      "#07111F",
  surface: "#0D1F35",
  card:    "#112340",
  border:  "#1E3A5F",
  teal:    "#00C9A7",
  amber:   "#F5A623",
  rose:    "#FF6B8A",
  text:    "#EDF2FF",
  muted:   "#7A9CC0",
  success: "#4ADEB2",
};

/* ═══════════════════════════════════════════════════════════════
   STATIC DATA
═══════════════════════════════════════════════════════════════ */
const SYMPTOMS = [
  { id: "fever",     icon: "🌡️", label: "Fever"       },
  { id: "cough",     icon: "😮‍💨", label: "Cough"       },
  { id: "headache",  icon: "🧠", label: "Headache"    },
  { id: "fatigue",   icon: "😴", label: "Fatigue"     },
  { id: "nausea",    icon: "🤢", label: "Nausea"      },
  { id: "chest",     icon: "❤️", label: "Chest Pain"  },
  { id: "breathing", icon: "🫁", label: "Breathing"   },
  { id: "throat",    icon: "🫶", label: "Sore Throat" },
  { id: "stomach",   icon: "🫃", label: "Stomach Ache"},
  { id: "joint",     icon: "🦴", label: "Joint Pain"  },
];

const DOCTORS = [
  {
    id: 1,
    name:      "Dr. Amina Uwase",
    specialty: "General Practitioner",
    rating:    4.9,
    reviews:   312,
    wait:      "Today",
    emoji:     "👩🏾‍⚕️",
    tag:       "Best Match",
  },
  {
    id: 2,
    name:      "Dr. Jean-Pierre Habimana",
    specialty: "Internal Medicine",
    rating:    4.8,
    reviews:   204,
    wait:      "Tomorrow",
    emoji:     "👨🏽‍⚕️",
    tag:       "Top Rated",
  },
  {
    id: 3,
    name:      "Dr. Claire Mukamana",
    specialty: "Pulmonologist",
    rating:    4.7,
    reviews:   178,
    wait:      "Today",
    emoji:     "👩🏽‍⚕️",
    tag:       "Specialist",
  },
];

const DAYS  = ["Mon 28", "Tue 29", "Wed 30", "Thu 1", "Fri 2"];
const TIMES = ["08:30", "09:00", "10:15", "11:00", "14:00", "14:45", "16:30", "17:00"];

// Deterministic QR-like cell (no Math.random in render)
const qrCell = (r, c) => ((r * 13 + c * 7 + r * c) % 5) > 1;

/* ═══════════════════════════════════════════════════════════════
   SHARED STYLE HELPERS
═══════════════════════════════════════════════════════════════ */
const cardStyle = {
  background:   C.card,
  border:       `1px solid ${C.border}`,
  borderRadius: 20,
  padding:      "18px 20px",
};

const primaryBtn = {
  background:  `linear-gradient(135deg, ${C.teal}, #00A88E)`,
  border:      "none",
  color:       "#07111F",
  borderRadius: 50,
  padding:     "15px 28px",
  fontWeight:  800,
  fontSize:    15,
  cursor:      "pointer",
  width:       "100%",
  fontFamily:  "'Nunito', sans-serif",
  letterSpacing: 0.3,
  transition:  "opacity 0.2s",
};

const ghostBtn = {
  ...primaryBtn,
  background: "transparent",
  border:     `1.5px solid ${C.border}`,
  color:      C.muted,
};

const chip = (active) => ({
  background:   active ? C.teal : C.surface,
  color:        active ? "#07111F" : C.muted,
  border:       `1px solid ${active ? C.teal : C.border}`,
  borderRadius: 50,
  padding:      "8px 16px",
  fontSize:     13,
  fontWeight:   active ? 800 : 600,
  cursor:       "pointer",
  transition:   "all 0.2s",
  whiteSpace:   "nowrap",
  userSelect:   "none",
});

/* ═══════════════════════════════════════════════════════════════
   SHARED COMPONENTS
═══════════════════════════════════════════════════════════════ */
function GlowOrb({ left, top, size, color, opacity = 0.08 }) {
  return (
    <div
      style={{
        position:     "absolute",
        left,
        top,
        width:        size,
        height:       size,
        background:   color,
        borderRadius: "50%",
        filter:       "blur(70px)",
        opacity,
        pointerEvents:"none",
        zIndex:       0,
      }}
    />
  );
}

function ProgressBar({ current, total }) {
  return (
    <div style={{ display: "flex", gap: 6, marginBottom: 20 }}>
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          style={{
            height:     3,
            flex:       1,
            borderRadius: 4,
            background: i < current ? C.teal : C.border,
            transition: "background 0.4s",
          }}
        />
      ))}
    </div>
  );
}

function Header({ title, subtitle, onBack, step, total }) {
  return (
    <div style={{ padding: "52px 24px 16px", position: "relative", zIndex: 1 }}>
      {onBack && (
        <button
          onClick={onBack}
          style={{
            background:   C.surface,
            border:       `1px solid ${C.border}`,
            borderRadius: 12,
            padding:      "8px 14px",
            color:        C.muted,
            cursor:       "pointer",
            fontSize:     17,
            marginBottom: 20,
            display:      "block",
            fontFamily:   "'Nunito', sans-serif",
          }}
        >
          ← Back
        </button>
      )}
      {step && <ProgressBar current={step} total={total} />}
      <h1 style={{ fontSize: 26, fontWeight: 900, margin: 0, lineHeight: 1.2, color: C.text }}>
        {title}
      </h1>
      {subtitle && (
        <p style={{ color: C.muted, marginTop: 8, fontSize: 14, lineHeight: 1.6 }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

function Wrapper({ children }) {
  return (
    <div
      className="screen-enter"
      style={{
        background: C.bg,
        minHeight:  "100vh",
        maxWidth:   430,
        margin:     "0 auto",
        position:   "relative",
        overflowX:  "hidden",
      }}
    >
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SCREEN 1 — SYMPTOM INPUT
═══════════════════════════════════════════════════════════════ */
function SymptomScreen({ onNext }) {
  const [selected,  setSelected]  = useState([]);
  const [severity,  setSeverity]  = useState(5);
  const [duration,  setDuration]  = useState("Today");

  const toggle = (id) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const handleNext = () => {
    if (selected.length === 0) return;
    onNext({ symptoms: selected, severity, duration });
  };

  return (
    <Wrapper>
      <GlowOrb left="-60px" top="40px"  size="280px" color={C.teal} />
      <GlowOrb left="200px" top="320px" size="200px" color={C.rose} opacity={0.06} />

      <Header
        title="How are you feeling?"
        subtitle="Tap all symptoms that apply. We'll find the right doctor for you."
        step={1}
        total={8}
      />

      <div style={{ padding: "0 24px", position: "relative", zIndex: 1 }}>
        {/* Symptom grid */}
        <div
          style={{
            display:             "grid",
            gridTemplateColumns: "1fr 1fr",
            gap:                 10,
            marginBottom:        28,
          }}
        >
          {SYMPTOMS.map((s) => {
            const active = selected.includes(s.id);
            return (
              <div
                key={s.id}
                onClick={() => toggle(s.id)}
                style={{
                  ...cardStyle,
                  background:  active ? "rgba(0,201,167,0.12)" : C.card,
                  border:      `1.5px solid ${active ? C.teal : C.border}`,
                  cursor:      "pointer",
                  textAlign:   "center",
                  padding:     "16px 10px",
                  transform:   active ? "scale(1.03)" : "scale(1)",
                  transition:  "all 0.2s",
                  userSelect:  "none",
                }}
              >
                <div style={{ fontSize: 26, marginBottom: 6, lineHeight: 1 }}>{s.icon}</div>
                <div
                  style={{
                    fontSize:   13,
                    fontWeight: 700,
                    color:      active ? C.teal : C.text,
                  }}
                >
                  {s.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* Severity slider */}
        <div style={{ ...cardStyle, marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
            <p style={{ fontSize: 12, color: C.muted, fontWeight: 700, letterSpacing: 1 }}>
              SEVERITY
            </p>
            <span style={{ color: C.amber, fontSize: 16, fontWeight: 900 }}>
              {severity} / 10
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={severity}
            onChange={(e) => setSeverity(Number(e.target.value))}
          />
          <div
            style={{
              display:        "flex",
              justifyContent: "space-between",
              fontSize:       11,
              color:          C.muted,
              marginTop:      6,
            }}
          >
            <span>Mild</span>
            <span>Moderate</span>
            <span>Severe</span>
          </div>
        </div>

        {/* Duration chips */}
        <div style={{ ...cardStyle, marginBottom: 28 }}>
          <p style={{ fontSize: 12, color: C.muted, fontWeight: 700, letterSpacing: 1, marginBottom: 12 }}>
            HOW LONG?
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {["Today", "2–3 days", "1 week", "1+ weeks"].map((d) => (
              <span key={d} onClick={() => setDuration(d)} style={chip(duration === d)}>
                {d}
              </span>
            ))}
          </div>
        </div>

        <button
          style={selected.length > 0 ? primaryBtn : { ...primaryBtn, opacity: 0.45, cursor: "not-allowed" }}
          onClick={handleNext}
        >
          {selected.length > 0
            ? `Find my doctor (${selected.length} symptom${selected.length > 1 ? "s" : ""}) →`
            : "Select at least one symptom"}
        </button>

        <div style={{ height: 40 }} />
      </div>
    </Wrapper>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SCREEN 2 — DOCTOR DISCOVERY
═══════════════════════════════════════════════════════════════ */
function DoctorScreen({ data, onNext, onBack }) {
  const [chosen, setChosen] = useState(null);
  const [filter, setFilter] = useState("All");

  const filters = ["All", "Today", "General", "Specialist"];

  const visible = DOCTORS.filter((d) => {
    if (filter === "All")       return true;
    if (filter === "Today")     return d.wait === "Today";
    if (filter === "General")   return d.specialty === "General Practitioner";
    if (filter === "Specialist") return d.specialty !== "General Practitioner";
    return true;
  });

  const handleNext = () => {
    const doctor = DOCTORS.find((d) => d.id === chosen);
    if (doctor) onNext({ doctor });
  };

  return (
    <Wrapper>
      <GlowOrb left="160px" top="-40px" size="260px" color={C.amber} opacity={0.07} />

      <Header
        title="Your recommended doctors"
        subtitle={`Based on ${data.symptoms.length} symptom${data.symptoms.length !== 1 ? "s" : ""} — severity ${data.severity}/10`}
        onBack={onBack}
        step={2}
        total={8}
      />

      <div style={{ padding: "0 24px", position: "relative", zIndex: 1 }}>
        {/* Filter chips */}
        <div
          style={{
            display:    "flex",
            gap:        8,
            overflowX:  "auto",
            marginBottom: 20,
            paddingBottom: 4,
          }}
        >
          {filters.map((f) => (
            <span key={f} onClick={() => setFilter(f)} style={{ ...chip(filter === f), flexShrink: 0 }}>
              {f}
            </span>
          ))}
        </div>

        {/* Doctor cards */}
        {visible.map((doc) => {
          const active = chosen === doc.id;
          return (
            <div
              key={doc.id}
              onClick={() => setChosen(doc.id)}
              style={{
                ...cardStyle,
                border:     `1.5px solid ${active ? C.teal : C.border}`,
                background: active ? "rgba(0,201,167,0.09)" : C.card,
                cursor:     "pointer",
                marginBottom: 14,
                transition: "all 0.2s",
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                {/* Avatar */}
                <div
                  style={{
                    width:        56,
                    height:       56,
                    borderRadius: 16,
                    background:   C.surface,
                    border:       `1px solid ${C.border}`,
                    display:      "flex",
                    alignItems:   "center",
                    justifyContent: "center",
                    fontSize:     28,
                    flexShrink:   0,
                  }}
                >
                  {doc.emoji}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                    <div>
                      <p style={{ fontWeight: 800, fontSize: 15, margin: 0, color: C.text }}>{doc.name}</p>
                      <p style={{ color: C.muted, fontSize: 12, margin: "3px 0 0" }}>{doc.specialty}</p>
                    </div>
                    <span
                      style={{
                        background:   "rgba(245,166,35,0.15)",
                        color:        C.amber,
                        fontSize:     10,
                        fontWeight:   800,
                        borderRadius: 8,
                        padding:      "3px 8px",
                        flexShrink:   0,
                        whiteSpace:   "nowrap",
                      }}
                    >
                      {doc.tag}
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: 16, marginTop: 10, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 12, color: C.muted }}>
                      ⭐{" "}
                      <strong style={{ color: C.text }}>{doc.rating}</strong>{" "}
                      ({doc.reviews} reviews)
                    </span>
                    <span
                      style={{
                        fontSize:   12,
                        fontWeight: 700,
                        color:      doc.wait === "Today" ? C.success : C.amber,
                      }}
                    >
                      ● Available {doc.wait}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {visible.length === 0 && (
          <p style={{ color: C.muted, textAlign: "center", padding: "30px 0", fontSize: 14 }}>
            No doctors match this filter. Try "All".
          </p>
        )}

        <button
          style={chosen ? primaryBtn : { ...primaryBtn, opacity: 0.45, cursor: "not-allowed" }}
          onClick={handleNext}
        >
          {chosen ? "Book this appointment →" : "Select a doctor to continue"}
        </button>
        <div style={{ height: 40 }} />
      </div>
    </Wrapper>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SCREEN 3 — APPOINTMENT BOOKING
═══════════════════════════════════════════════════════════════ */
function BookingScreen({ data, onNext, onBack }) {
  const [day,  setDay]  = useState("Wed 30");
  const [time, setTime] = useState(null);

  const doctor = data.doctor || DOCTORS[0];

  return (
    <Wrapper>
      <GlowOrb left="-40px" top="200px" size="200px" color={C.teal} opacity={0.06} />

      <Header
        title="Pick your slot"
        subtitle={`Booking with ${doctor.name}`}
        onBack={onBack}
        step={3}
        total={8}
      />

      <div style={{ padding: "0 24px", position: "relative", zIndex: 1 }}>
        {/* Doctor mini card */}
        <div style={{ ...cardStyle, marginBottom: 20, display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width:        50,
              height:       50,
              borderRadius: 14,
              background:   C.surface,
              display:      "flex",
              alignItems:   "center",
              justifyContent: "center",
              fontSize:     26,
              border:       `1px solid ${C.border}`,
              flexShrink:   0,
            }}
          >
            {doctor.emoji}
          </div>
          <div>
            <p style={{ fontWeight: 800, margin: 0, fontSize: 14, color: C.text }}>{doctor.name}</p>
            <p style={{ color: C.muted, margin: "2px 0 0", fontSize: 12 }}>{doctor.specialty}</p>
          </div>
        </div>

        {/* Day selector */}
        <div style={{ ...cardStyle, marginBottom: 16 }}>
          <p style={{ fontSize: 12, color: C.muted, fontWeight: 700, letterSpacing: 1, marginBottom: 14 }}>
            SELECT DAY
          </p>
          <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
            {DAYS.map((d) => {
              const [wd, dt] = d.split(" ");
              return (
                <div
                  key={d}
                  onClick={() => setDay(d)}
                  style={{
                    ...chip(day === d),
                    flexShrink:   0,
                    textAlign:    "center",
                    minWidth:     60,
                    padding:      "10px 12px",
                    borderRadius: 14,
                  }}
                >
                  <div style={{ fontSize: 11, marginBottom: 2 }}>{wd}</div>
                  <div style={{ fontSize: 18, fontWeight: 900 }}>{dt}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Time slots */}
        <div style={{ ...cardStyle, marginBottom: 24 }}>
          <p style={{ fontSize: 12, color: C.muted, fontWeight: 700, letterSpacing: 1, marginBottom: 14 }}>
            AVAILABLE TIMES
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {TIMES.map((t) => (
              <div
                key={t}
                onClick={() => setTime(t)}
                style={{
                  ...chip(time === t),
                  textAlign:    "center",
                  padding:      "13px 0",
                  borderRadius: 14,
                  fontSize:     14,
                  fontWeight:   700,
                }}
              >
                {t}
              </div>
            ))}
          </div>
        </div>

        <button
          style={time ? primaryBtn : { ...primaryBtn, opacity: 0.45, cursor: "not-allowed" }}
          onClick={() => time && onNext({ day, time })}
        >
          {time ? `Confirm — ${day} at ${time} →` : "Select a time slot"}
        </button>
        <div style={{ height: 40 }} />
      </div>
    </Wrapper>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SCREEN 4 — CONFIRMATION
═══════════════════════════════════════════════════════════════ */
function ConfirmScreen({ data, onNext, onBack }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(t);
  }, []);

  const doctor = data.doctor || DOCTORS[0];
  const rows = [
    ["Doctor",         `${doctor.name}`],
    ["Specialty",      doctor.specialty],
    ["Date",           data.day   || "Wed 30"],
    ["Time",           data.time  || "09:00"],
    ["Hospital",       "King Faisal Hospital, Kigali"],
    ["Room",           "Wing A — Ground Floor, Room 14"],
  ];

  return (
    <Wrapper>
      <GlowOrb left="40px" top="80px" size="300px" color={C.success} opacity={0.05} />

      <Header
        title="You're confirmed!"
        subtitle="A reminder will be sent 24 hours before your visit."
        onBack={onBack}
        step={4}
        total={8}
      />

      <div style={{ padding: "0 24px", position: "relative", zIndex: 1 }}>
        {/* Checkmark */}
        <div style={{ textAlign: "center", padding: "12px 0 28px" }}>
          <div
            style={{
              width:        80,
              height:       80,
              borderRadius: "50%",
              margin:       "0 auto 16px",
              background:   ready ? "rgba(74,222,178,0.15)" : "transparent",
              border:       `2px solid ${ready ? C.success : C.border}`,
              display:      "flex",
              alignItems:   "center",
              justifyContent: "center",
              fontSize:     34,
              color:        C.success,
              transition:   "all 0.5s ease",
              transform:    ready ? "scale(1)" : "scale(0.6)",
            }}
          >
            ✓
          </div>
          <p style={{ color: C.success, fontWeight: 800, fontSize: 16 }}>
            Appointment Confirmed
          </p>
        </div>

        {/* Details table */}
        <div style={{ ...cardStyle, marginBottom: 16 }}>
          {rows.map(([label, val], i) => (
            <div
              key={label}
              style={{
                display:        "flex",
                justifyContent: "space-between",
                alignItems:     "flex-start",
                padding:        "11px 0",
                borderBottom:   i < rows.length - 1 ? `1px solid ${C.border}` : "none",
                gap:            12,
              }}
            >
              <span style={{ color: C.muted, fontSize: 13, flexShrink: 0 }}>{label}</span>
              <span style={{ fontWeight: 700, fontSize: 13, textAlign: "right", color: C.text }}>
                {val}
              </span>
            </div>
          ))}
        </div>

        {/* Offline notice */}
        <div
          style={{
            ...cardStyle,
            background: "rgba(245,166,35,0.08)",
            border:     `1px solid rgba(245,166,35,0.3)`,
            marginBottom: 24,
            display:    "flex",
            gap:        10,
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: 20 }}>📡</span>
          <p style={{ fontSize: 13, color: C.amber, fontWeight: 700, margin: 0 }}>
            This confirmation is saved offline — works without internet.
          </p>
        </div>

        <button style={primaryBtn} onClick={onNext}>
          Proceed to check-in →
        </button>
        <div style={{ height: 40 }} />
      </div>
    </Wrapper>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SCREEN 5 — HOSPITAL CHECK-IN
═══════════════════════════════════════════════════════════════ */
// Pre-computed QR grid (deterministic, never changes on re-render)
const QR_ROWS = 14;
const QR_COLS = 14;
const QR_GRID = Array.from({ length: QR_ROWS }, (_, r) =>
  Array.from({ length: QR_COLS }, (_, c) => qrCell(r, c))
);

function CheckInScreen({ data, onNext, onBack }) {
  const time   = data.time   || "09:00";

  const info = [
    { icon: "📍", label: "Wing A",   sub: "Ground Floor"  },
    { icon: "🚪", label: "Room 14",  sub: "Reception"     },
    { icon: "⏰", label: time,       sub: "Your slot"     },
    { icon: "👤", label: "Walk-in",  sub: "No kiosk queue"},
  ];

  return (
    <Wrapper>
      <GlowOrb left="100px" top="-60px" size="260px" color={C.teal} opacity={0.07} />

      <Header
        title="Hospital Check-In"
        subtitle="Show this QR code at the reception desk."
        onBack={onBack}
        step={5}
        total={8}
      />

      <div style={{ padding: "0 24px", position: "relative", zIndex: 1 }}>
        {/* QR card */}
        <div style={{ ...cardStyle, textAlign: "center", padding: 28, marginBottom: 20 }}>
          <div
            style={{
              width:        168,
              height:       168,
              margin:       "0 auto 16px",
              background:   "#fff",
              borderRadius: 16,
              padding:      14,
              display:      "flex",
              alignItems:   "center",
              justifyContent: "center",
            }}
          >
            <svg width="140" height="140" viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg">
              {/* Data cells */}
              {QR_GRID.map((row, r) =>
                row.map((filled, c) =>
                  filled ? (
                    <rect
                      key={`${r}-${c}`}
                      x={c * 10}
                      y={r * 10}
                      width={9}
                      height={9}
                      rx={1}
                      fill="#07111F"
                    />
                  ) : null
                )
              )}
              {/* Top-left finder */}
              <rect x="0"   y="0"   width="40" height="40" rx="5" fill="#07111F" />
              <rect x="4"   y="4"   width="32" height="32" rx="3" fill="#fff"    />
              <rect x="10"  y="10"  width="20" height="20" rx="2" fill="#07111F" />
              {/* Top-right finder */}
              <rect x="100" y="0"   width="40" height="40" rx="5" fill="#07111F" />
              <rect x="104" y="4"   width="32" height="32" rx="3" fill="#fff"    />
              <rect x="110" y="10"  width="20" height="20" rx="2" fill="#07111F" />
              {/* Bottom-left finder */}
              <rect x="0"   y="100" width="40" height="40" rx="5" fill="#07111F" />
              <rect x="4"   y="104" width="32" height="32" rx="3" fill="#fff"    />
              <rect x="10"  y="110" width="20" height="20" rx="2" fill="#07111F" />
            </svg>
          </div>

          <p
            style={{
              fontFamily:    "monospace",
              fontSize:      11,
              color:         C.muted,
              letterSpacing: 2,
              margin:        0,
            }}
          >
            APT-KFH-2026-0430-09423
          </p>
          <p style={{ marginTop: 8, fontSize: 13, color: C.success, fontWeight: 700 }}>
            ✓ Saved offline
          </p>
        </div>

        {/* Info grid */}
        <div
          style={{
            display:             "grid",
            gridTemplateColumns: "1fr 1fr",
            gap:                 12,
            marginBottom:        24,
          }}
        >
          {info.map((item) => (
            <div
              key={item.label}
              style={{ ...cardStyle, textAlign: "center", padding: "16px 10px" }}
            >
              <div style={{ fontSize: 22 }}>{item.icon}</div>
              <p style={{ fontWeight: 800, margin: "8px 0 2px", fontSize: 14, color: C.text }}>
                {item.label}
              </p>
              <p style={{ color: C.muted, margin: 0, fontSize: 11 }}>{item.sub}</p>
            </div>
          ))}
        </div>

        <button style={primaryBtn} onClick={onNext}>
          I've arrived — track my wait →
        </button>
        <div style={{ height: 40 }} />
      </div>
    </Wrapper>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SCREEN 6 — LIVE WAITING ROOM
═══════════════════════════════════════════════════════════════ */
function WaitingScreen({ data, onNext, onBack }) {
  const [position, setPosition] = useState(5);
  const [minutes,  setMinutes]  = useState(22);

  const doctor = data.doctor || DOCTORS[0];

  useEffect(() => {
    const tickPos = setInterval(() => {
      setPosition((p) => (p > 1 ? p - 1 : p));
    }, 12000);
    const tickMin = setInterval(() => {
      setMinutes((m) => (m > 0 ? m - 1 : 0));
    }, 10000);
    return () => {
      clearInterval(tickPos);
      clearInterval(tickMin);
    };
  }, []);

  const TOTAL_SLOTS = 8;

  return (
    <Wrapper>
      <GlowOrb left="30px"  top="80px"  size="320px" color={C.teal} opacity={0.04} />
      <GlowOrb left="160px" top="400px" size="180px" color={C.rose} opacity={0.04} />

      <Header
        title="Live Waiting Room"
        subtitle={`Queue for ${doctor.name} — ${doctor.specialty}`}
        onBack={onBack}
        step={6}
        total={8}
      />

      <div style={{ padding: "0 24px", position: "relative", zIndex: 1 }}>
        {/* Pulse circle */}
        <div
          style={{
            textAlign:  "center",
            padding:    "10px 0 90px",
            position:   "relative",
          }}
        >
          {/* Rings rendered via CSS animation (no JS toggle) */}
          {[1, 2, 3].map((ring) => (
            <div
              key={ring}
              className="pulse-ring"
              style={{
                width:            70 + ring * 50,
                height:           70 + ring * 50,
                animationDelay:   `${ring * 0.5}s`,
                animationDuration:"2.4s",
              }}
            />
          ))}

          {/* Core circle */}
          <div
            style={{
              width:          90,
              height:         90,
              borderRadius:   "50%",
              background:     "rgba(0,201,167,0.1)",
              border:         `2px solid ${C.teal}`,
              display:        "inline-flex",
              flexDirection:  "column",
              alignItems:     "center",
              justifyContent: "center",
              position:       "relative",
              zIndex:         2,
            }}
          >
            <span style={{ fontSize: 30, fontWeight: 900, color: C.teal, lineHeight: 1 }}>
              {position}
            </span>
            <span style={{ fontSize: 9, color: C.muted, fontWeight: 700, letterSpacing: 1 }}>
              IN QUEUE
            </span>
          </div>

          {/* Wait time */}
          <div style={{ position: "absolute", bottom: 0, width: "100%", textAlign: "center" }}>
            <p style={{ fontSize: 38, fontWeight: 900, margin: 0, color: C.text, lineHeight: 1 }}>
              {minutes}
              <span style={{ fontSize: 16, color: C.muted, fontWeight: 600 }}> min</span>
            </p>
            <p style={{ color: C.muted, fontSize: 13, margin: "4px 0 0" }}>Estimated wait</p>
          </div>
        </div>

        {/* Queue dots */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20, justifyContent: "center" }}>
          {Array.from({ length: TOTAL_SLOTS }).map((_, i) => {
            const done    = i < position - 1;
            const current = i === position - 1;
            return (
              <div
                key={i}
                style={{
                  width:        32,
                  height:       32,
                  borderRadius: "50%",
                  background:   done ? C.surface : current ? C.teal : C.card,
                  border:       `1.5px solid ${current ? C.teal : done ? C.border : C.border}`,
                  display:      "flex",
                  alignItems:   "center",
                  justifyContent: "center",
                  fontSize:     13,
                  color:        done ? C.success : current ? "#07111F" : C.border,
                  fontWeight:   700,
                  transition:   "all 0.5s",
                }}
              >
                {done ? "✓" : current ? "👤" : ""}
              </div>
            );
          })}
        </div>

        {/* Tip */}
        <div
          style={{
            ...cardStyle,
            display:    "flex",
            gap:        12,
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <span style={{ fontSize: 24, flexShrink: 0 }}>💆</span>
          <div>
            <p style={{ fontWeight: 700, margin: 0, fontSize: 13, color: C.text }}>
              While you wait…
            </p>
            <p style={{ color: C.muted, margin: "4px 0 0", fontSize: 12, lineHeight: 1.5 }}>
              Stay seated near the display screen. We'll notify you 2 minutes before your turn.
            </p>
          </div>
        </div>

        <button style={primaryBtn} onClick={onNext}>
          View post-visit summary →
        </button>
        <div style={{ height: 40 }} />
      </div>
    </Wrapper>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SCREEN 7 — POST-VISIT SUMMARY
═══════════════════════════════════════════════════════════════ */
const MEDICATIONS = [
  { key: "amox", name: "Amoxicillin 500mg",  freq: "3× daily · 7 days",       icon: "💊", color: C.teal  },
  { key: "para", name: "Paracetamol 1000mg", freq: "As needed (max 4×/day)",   icon: "🟡", color: C.amber },
  { key: "lora", name: "Loratadine 10mg",    freq: "1× daily · 5 days",        icon: "🔵", color: C.rose  },
];

function SummaryScreen({ data, onNext, onBack }) {
  const doctor = data.doctor || DOCTORS[0];

  return (
    <Wrapper>
      <GlowOrb left="180px" top="50px" size="240px" color={C.amber} opacity={0.07} />

      <Header
        title="Visit Summary"
        subtitle={`Prepared by ${doctor.name}`}
        onBack={onBack}
        step={7}
        total={8}
      />

      <div style={{ padding: "0 24px", position: "relative", zIndex: 1 }}>
        {/* Diagnosis */}
        <div
          style={{
            ...cardStyle,
            marginBottom: 16,
            background:   "rgba(0,201,167,0.06)",
            border:       `1px solid rgba(0,201,167,0.25)`,
          }}
        >
          <p style={{ fontSize: 11, color: C.muted, fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>
            DIAGNOSIS
          </p>
          <p style={{ fontWeight: 800, fontSize: 18, margin: 0, color: C.text }}>
            Acute Upper Respiratory Infection
          </p>
          <p style={{ color: C.success, fontSize: 13, margin: "6px 0 0", fontWeight: 700 }}>
            ● Mild — No hospitalisation required
          </p>
        </div>

        {/* Medications */}
        <div style={{ ...cardStyle, marginBottom: 16 }}>
          <p style={{ fontSize: 11, color: C.muted, fontWeight: 700, letterSpacing: 1, marginBottom: 16 }}>
            PRESCRIBED MEDICATIONS
          </p>
          {MEDICATIONS.map((med) => (
            <div
              key={med.key}
              style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 14 }}
            >
              <div
                style={{
                  width:        42,
                  height:       42,
                  borderRadius: 13,
                  background:   C.surface,
                  border:       `1px solid ${C.border}`,
                  display:      "flex",
                  alignItems:   "center",
                  justifyContent: "center",
                  fontSize:     20,
                  flexShrink:   0,
                }}
              >
                {med.icon}
              </div>
              <div>
                <p style={{ fontWeight: 700, margin: 0, fontSize: 14, color: C.text }}>
                  {med.name}
                </p>
                <p style={{ color: C.muted, margin: "3px 0 0", fontSize: 12 }}>{med.freq}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Doctor's notes */}
        <div style={{ ...cardStyle, marginBottom: 24 }}>
          <p style={{ fontSize: 11, color: C.muted, fontWeight: 700, letterSpacing: 1, marginBottom: 10 }}>
            DOCTOR'S NOTES
          </p>
          <p style={{ fontSize: 13, lineHeight: 1.7, color: C.text, margin: 0 }}>
            Rest for 2–3 days and drink plenty of fluids. Avoid cold foods and drinks.
            Return if fever exceeds 39 °C or symptoms worsen after 3 days.
          </p>
        </div>

        <button style={primaryBtn} onClick={onNext}>
          Set medication reminders →
        </button>
        <div style={{ height: 40 }} />
      </div>
    </Wrapper>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SCREEN 8 — MEDICATION REMINDERS
═══════════════════════════════════════════════════════════════ */
const MED_TIMES = {
  amox: ["07:00", "13:00", "19:00"],
  para: ["As needed"],
  lora: ["08:00"],
};

function RemindersScreen({ data, onBack }) {
  const [enabled, setEnabled] = useState({ amox: true, para: false, lora: true });

  const toggle = (key) =>
    setEnabled((prev) => ({ ...prev, [key]: !prev[key] }));

  const doctor = data.doctor || DOCTORS[0];

  return (
    <Wrapper>
      <GlowOrb left="-30px"  top="130px" size="220px" color={C.rose} opacity={0.05} />
      <GlowOrb left="180px"  top="420px" size="180px" color={C.teal} opacity={0.06} />

      <Header
        title="Medication reminders"
        subtitle="We'll notify you at the right time, every day."
        onBack={onBack}
        step={8}
        total={8}
      />

      <div style={{ padding: "0 24px", position: "relative", zIndex: 1 }}>
        {MEDICATIONS.map((med) => (
          <div key={med.key} style={{ ...cardStyle, marginBottom: 14 }}>
            <div
              style={{
                display:        "flex",
                justifyContent: "space-between",
                alignItems:     "center",
                marginBottom:   enabled[med.key] ? 14 : 0,
              }}
            >
              {/* Icon + name */}
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <div
                  style={{
                    width:        44,
                    height:       44,
                    borderRadius: 14,
                    background:   C.surface,
                    border:       `1px solid ${C.border}`,
                    display:      "flex",
                    alignItems:   "center",
                    justifyContent: "center",
                    fontSize:     20,
                    flexShrink:   0,
                  }}
                >
                  {med.icon}
                </div>
                <div>
                  <p style={{ fontWeight: 800, margin: 0, fontSize: 14, color: C.text }}>{med.name}</p>
                  <p style={{ color: C.muted, margin: "3px 0 0", fontSize: 12 }}>{med.freq}</p>
                </div>
              </div>

              {/* Toggle */}
              <div
                onClick={() => toggle(med.key)}
                style={{
                  width:        46,
                  height:       26,
                  borderRadius: 50,
                  background:   enabled[med.key] ? C.teal : C.border,
                  cursor:       "pointer",
                  position:     "relative",
                  transition:   "background 0.3s",
                  flexShrink:   0,
                }}
              >
                <div
                  style={{
                    width:        20,
                    height:       20,
                    borderRadius: "50%",
                    background:   "#fff",
                    position:     "absolute",
                    top:          3,
                    left:         enabled[med.key] ? 22 : 3,
                    transition:   "left 0.3s",
                  }}
                />
              </div>
            </div>

            {/* Time chips */}
            {enabled[med.key] && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {MED_TIMES[med.key].map((t) => (
                  <span
                    key={t}
                    style={{
                      background:   "rgba(0,201,167,0.12)",
                      color:        C.teal,
                      border:       `1px solid rgba(0,201,167,0.3)`,
                      borderRadius: 10,
                      fontSize:     12,
                      fontWeight:   700,
                      padding:      "5px 14px",
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* Follow-up */}
        <div
          style={{
            ...cardStyle,
            background:   "rgba(74,222,178,0.06)",
            border:       `1px solid rgba(74,222,178,0.2)`,
            marginBottom: 28,
          }}
        >
          <p style={{ fontWeight: 800, fontSize: 14, marginBottom: 6, color: C.text }}>
            Follow-up Visit
          </p>
          <p style={{ color: C.muted, fontSize: 13, margin: 0, lineHeight: 1.6 }}>
            Scheduled for{" "}
            <strong style={{ color: C.success }}>7 May 2026</strong> with{" "}
            <strong style={{ color: C.text }}>{doctor.name}</strong>
          </p>
        </div>

        {/* Closing */}
        <div style={{ textAlign: "center", padding: "8px 0 0" }}>
          <div style={{ fontSize: 52, marginBottom: 14 }}>🌿</div>
          <p style={{ fontWeight: 900, fontSize: 20, marginBottom: 10, color: C.text }}>
            You're on your way to recovery.
          </p>
          <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.7 }}>
            Take your medications on time, rest well, and reach out if anything feels wrong.
            We're with you every step.
          </p>
        </div>

        <div style={{ height: 50 }} />
      </div>
    </Wrapper>
  );
}

/* ═══════════════════════════════════════════════════════════════
   APP SHELL
═══════════════════════════════════════════════════════════════ */
const INITIAL_DATA = {
  symptoms: [],
  severity: 5,
  duration: "Today",
  doctor:   null,
  day:      "Wed 30",
  time:     null,
};

export default function App() {
  const [screen, setScreen] = useState(0);
  const [data,   setData]   = useState(INITIAL_DATA);

  // Merge new data and advance one screen
  const go = (patch = {}) => {
    setData((prev) => ({ ...prev, ...patch }));
    setScreen((s) => s + 1);
  };

  const back = () => setScreen((s) => Math.max(0, s - 1));

  const screens = [
    <SymptomScreen  key={0} onNext={go} />,
    <DoctorScreen   key={1} data={data} onNext={go}         onBack={back} />,
    <BookingScreen  key={2} data={data} onNext={go}         onBack={back} />,
    <ConfirmScreen  key={3} data={data} onNext={() => go()} onBack={back} />,
    <CheckInScreen  key={4} data={data} onNext={() => go()} onBack={back} />,
    <WaitingScreen  key={5} data={data} onNext={() => go()} onBack={back} />,
    <SummaryScreen  key={6} data={data} onNext={() => go()} onBack={back} />,
    <RemindersScreen key={7} data={data}                    onBack={back} />,
  ];

  return screens[screen] ?? screens[0];
}
