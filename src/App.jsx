import { useState, useEffect, useRef } from "react";

// ─── Tour Script ────────────────────────────────────────────────────────────

const TOUR = [
  { duration: 4000, caption: "Meet Ram Prasad.", sub: "Security guard in small-town India. His loan was just rejected.", scene: "intro" },
  { duration: 4000, caption: "His agent sends his credit report on WhatsApp.", sub: "No app to download. The local agent he trusts uses MyScore.", scene: "upload" },
  { duration: 3500, caption: "Our AI reads it in seconds.", sub: "What used to take a financial advisor an hour, costing £15.", scene: "scanning" },
  { duration: 5500, caption: "Score: 528. Four issues found.", sub: "Each one explained in plain language. With a fix.", scene: "diagnosis" },
  { duration: 5000, caption: "The biggest problem: a ₹700 write-off he didn't know about.", sub: "Disputable. We auto-draft the letter and file it for him.", scene: "dispute" },
  { duration: 5000, caption: "Then we show which lenders will actually say yes.", sub: "No more blind applications. No more rejection spirals.", scene: "lenders" },
  { duration: 4500, caption: "And the products that build his score along the way.", sub: "Savings account → secured card → real loan. The journey, monetised.", scene: "products" },
  { duration: 4000, caption: "30 days later: 528 → 647.", sub: "Ram gets the loan. The agent earns commission on every step.", scene: "result" },
];

const TOTAL = TOUR.reduce((s, t) => s + t.duration, 0);

const ISSUES = [
  { sev: "critical", title: "₹700 written-off balance", impact: "+40–60 pts" },
  { sev: "high", title: "Card utilisation at 85%", impact: "+20–35 pts" },
  { sev: "high", title: "'Settled' remark on Bajaj", impact: "+15–25 pts" },
  { sev: "medium", title: "7 recent hard inquiries", impact: "+10–15 pts" },
];

const LENDERS = [
  { name: "Muthoot Finance", type: "Gold Loan", approval: 95, status: "go" },
  { name: "SBM Bank", type: "Secured Card", approval: 98, status: "go" },
  { name: "Ujjivan SFB", type: "Personal Loan", approval: 72, status: "soon" },
  { name: "HDFC Bank", type: "Personal Loan", approval: 8, status: "wait" },
];

const PRODUCTS = [
  { icon: "🏦", name: "Savings Account", impact: "Builds history", earn: "₹150" },
  { icon: "💳", name: "Secured Card", impact: "+30–50 pts in 3 mo", earn: "₹900" },
  { icon: "📄", name: "Personal Loan", impact: "12% vs 30% rate", earn: "₹1,790", locked: true },
];

const sevC = { critical: "#EF4444", high: "#F59E0B", medium: "#3B82F6" };
const stC = { go: "#10B981", soon: "#F59E0B", wait: "#475569" };
const stL = { go: "Apply now", soon: "Almost there", wait: "Not yet" };

// WhatsApp CTA URL
const WHATSAPP_URL = "https://wa.me/917017491972?text=Hi%20MyScore%2C%20I%27d%20like%20to%20check%20my%20credit%20score.";

// ─── Tour Player ────────────────────────────────────────────────────────────

function TourPlayer() {
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);
  const rafRef = useRef(null);
  const startRef = useRef(0);
  const pausedAtRef = useRef(0);

  let cumulative = 0, sceneIndex = 0, sceneElapsed = 0;
  for (let i = 0; i < TOUR.length; i++) {
    if (elapsed < cumulative + TOUR[i].duration) {
      sceneIndex = i; sceneElapsed = elapsed - cumulative; break;
    }
    cumulative += TOUR[i].duration;
    if (i === TOUR.length - 1) sceneIndex = i;
  }

  useEffect(() => {
    if (!playing) { if (rafRef.current) cancelAnimationFrame(rafRef.current); return; }
    startRef.current = performance.now() - pausedAtRef.current;
    const tick = (now) => {
      const t = now - startRef.current;
      if (t >= TOTAL) { setElapsed(TOTAL); setPlaying(false); setDone(true); return; }
      setElapsed(t);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [playing]);

  const handlePlay = () => { if (done) { setElapsed(0); pausedAtRef.current = 0; setDone(false); } setPlaying(true); };
  const handlePause = () => { pausedAtRef.current = elapsed; setPlaying(false); };
  const handleRestart = () => { setElapsed(0); pausedAtRef.current = 0; setDone(false); setPlaying(true); };
  const seek = (i) => { let c = 0; for (let j = 0; j < i; j++) c += TOUR[j].duration; setElapsed(c); pausedAtRef.current = c; setDone(false); };

  const scene = TOUR[sceneIndex];
  const progress = elapsed / TOTAL;

  return (
    <div style={{ maxWidth: 880, margin: "0 auto" }}>
      <div style={{ background: "#0a0f1c", borderRadius: 16, overflow: "hidden", border: "1px solid #1e293b",
        boxShadow: "0 30px 100px rgba(0,0,0,0.6)", position: "relative" }}>

        <div style={{ background: "#0a0f1c", padding: "12px 20px", display: "flex", alignItems: "center", gap: 8,
          borderBottom: "1px solid #1e293b" }}>
          <div style={{ display: "flex", gap: 6 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#475569" }} />
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#475569" }} />
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#475569" }} />
          </div>
          <div style={{ flex: 1, textAlign: "center", fontSize: 11, color: "#64748b" }}>myscore.global · Live Demo</div>
          <div style={{ width: 56 }} />
        </div>

        <div style={{ position: "relative", aspectRatio: "16/10", background: "#020617", overflow: "hidden" }}>
          {!playing && elapsed === 0 && !done && <PosterFrame onPlay={handlePlay} />}
          {(playing || elapsed > 0) && (
            <Scene key={sceneIndex} scene={scene.scene} sceneElapsed={sceneElapsed} sceneDuration={scene.duration} />
          )}

          {(playing || elapsed > 0) && (
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0,
              background: "linear-gradient(to top, rgba(2,6,23,0.95) 0%, rgba(2,6,23,0.8) 60%, transparent 100%)",
              padding: "60px 32px 28px", animation: "fadeIn 0.6s ease" }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: "#f1f5f9", letterSpacing: -0.5, lineHeight: 1.2,
                animation: "slideUp 0.5s ease" }}>{scene.caption}</div>
              <div style={{ fontSize: 14, color: "#94a3b8", marginTop: 6, lineHeight: 1.5,
                animation: "slideUp 0.5s 0.1s ease backwards" }}>{scene.sub}</div>
            </div>
          )}

          {done && (
            <div style={{ position: "absolute", inset: 0, background: "rgba(2,6,23,0.92)",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
              <div style={{ fontSize: 24, fontWeight: 800 }}>That's MyScore.</div>
              <div style={{ fontSize: 14, color: "#94a3b8", maxWidth: 360, textAlign: "center" }}>
                30 seconds of work · ₹47 point uplift · ₹2,840 in agent commission
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button onClick={handleRestart} style={{ background: "transparent", color: "#94a3b8",
                  border: "1px solid #1e293b", borderRadius: 10, padding: "12px 20px", fontSize: 13, fontWeight: 600,
                  cursor: "pointer", fontFamily: "inherit" }}>Watch again</button>
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
                  style={{ background: "#10B981", color: "#022c22", borderRadius: 10, padding: "12px 24px",
                    fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", textDecoration: "none",
                    display: "inline-flex", alignItems: "center", gap: 6 }}>
                  Try it on WhatsApp →
                </a>
              </div>
            </div>
          )}
        </div>

        <div style={{ background: "#0a0f1c", padding: "10px 16px", display: "flex", alignItems: "center", gap: 12,
          borderTop: "1px solid #1e293b" }}>
          {!playing ? (
            <button onClick={handlePlay} style={{ background: "#10B981", border: "none", width: 32, height: 32,
              borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#022c22", fontSize: 12, marginLeft: 2 }}>▶</span>
            </button>
          ) : (
            <button onClick={handlePause} style={{ background: "#475569", border: "none", width: 32, height: 32,
              borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#fff", fontSize: 12 }}>❚❚</span>
            </button>
          )}

          <div style={{ flex: 1, height: 4, background: "#1e293b", borderRadius: 2, position: "relative", cursor: "pointer" }}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const pct = (e.clientX - rect.left) / rect.width;
              setElapsed(pct * TOTAL); pausedAtRef.current = pct * TOTAL;
            }}>
            <div style={{ height: "100%", background: "#10B981", borderRadius: 2, width: `${progress * 100}%`,
              transition: "width 0.05s linear" }} />
            {TOUR.slice(0, -1).reduce((acc, t) => {
              const prev = acc.length ? acc[acc.length - 1] : 0;
              acc.push(prev + t.duration / TOTAL * 100);
              return acc;
            }, []).map((pct, i) => (
              <div key={i} style={{ position: "absolute", left: `${pct}%`, top: -2, width: 2, height: 8,
                background: "#020617" }} />
            ))}
          </div>

          <span style={{ fontSize: 12, color: "#64748b", fontVariantNumeric: "tabular-nums" }}>
            {Math.floor(elapsed / 1000)}s / {Math.floor(TOTAL / 1000)}s
          </span>
        </div>
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 12, justifyContent: "center", flexWrap: "wrap" }}>
        {TOUR.map((t, i) => (
          <button key={i} onClick={() => seek(i)} style={{
            background: sceneIndex === i && (playing || elapsed > 0) ? "#064e3b" : "transparent",
            color: sceneIndex === i && (playing || elapsed > 0) ? "#a7f3d0" : "#64748b",
            border: `1px solid ${sceneIndex === i && (playing || elapsed > 0) ? "#065f46" : "#1e293b"}`,
            borderRadius: 20, padding: "5px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer",
            fontFamily: "inherit", transition: "all 0.15s"
          }}>
            {i + 1}. {t.scene === "intro" ? "Meet Ram" : t.scene === "upload" ? "Upload" :
              t.scene === "scanning" ? "AI Scan" : t.scene === "diagnosis" ? "Diagnosis" :
              t.scene === "dispute" ? "Auto-Dispute" : t.scene === "lenders" ? "Lender Match" :
              t.scene === "products" ? "Cross-Sell" : "Result"}
          </button>
        ))}
      </div>
    </div>
  );
}

function PosterFrame({ onPlay }) {
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 20,
      background: "radial-gradient(circle at center, #0f172a 0%, #020617 100%)" }}>
      <button onClick={onPlay} style={{ background: "#10B981", border: "none", width: 72, height: 72,
        borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 0 60px rgba(16,185,129,0.4)", animation: "glow 2s infinite" }}>
        <span style={{ color: "#022c22", fontSize: 24, marginLeft: 4 }}>▶</span>
      </button>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: "#f1f5f9" }}>See how MyScore works</div>
        <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>35-second product tour · No signup needed</div>
      </div>
    </div>
  );
}

function Scene({ scene, sceneElapsed, sceneDuration }) {
  const p = Math.min(sceneElapsed / sceneDuration, 1);
  return (
    <div style={{ position: "absolute", inset: 0, padding: "40px 60px 140px", display: "flex",
      alignItems: "center", justifyContent: "center", animation: "fadeIn 0.5s ease" }}>
      {scene === "intro" && (
        <div style={{ textAlign: "center", animation: "scaleIn 0.6s ease" }}>
          <div style={{ width: 100, height: 100, borderRadius: "50%", background: "linear-gradient(135deg, #F59E0B, #EF4444)",
            margin: "0 auto 20px", display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 44, fontWeight: 900, color: "#fff", animation: "float 3s ease-in-out infinite" }}>R</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>Ram Prasad</div>
          <div style={{ fontSize: 14, color: "#94a3b8", marginTop: 4 }}>Security guard · Bijnor, India</div>
          <div style={{ fontSize: 13, color: "#EF4444", marginTop: 12, padding: "6px 16px",
            background: "rgba(239,68,68,0.15)", borderRadius: 20, display: "inline-block" }}>
            ✗ Loan rejected — score 528
          </div>
        </div>
      )}
      {scene === "upload" && <WhatsAppMockup phase={p} />}
      {scene === "scanning" && <ScanningMockup phase={p} />}
      {scene === "diagnosis" && <DiagnosisMockup phase={p} />}
      {scene === "dispute" && <DisputeMockup phase={p} />}
      {scene === "lenders" && <LendersMockup phase={p} />}
      {scene === "products" && <ProductsMockup phase={p} />}
      {scene === "result" && <ResultMockup phase={p} />}
    </div>
  );
}

function WhatsAppMockup({ phase }) {
  return (
    <div style={{ width: 320, background: "#0a1f1a", borderRadius: 16, overflow: "hidden",
      border: "1px solid #1e293b", animation: "slideInRight 0.5s ease" }}>
      <div style={{ background: "#075E54", padding: "10px 14px", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#128C7E", display: "flex",
          alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 14, fontWeight: 700 }}>MS</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>MyScore</div>
          <div style={{ fontSize: 10, color: "#a7f3d0" }}>WhatsApp · online</div>
        </div>
      </div>
      <div style={{ padding: 12, minHeight: 160 }}>
        {phase > 0.1 && (
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 6, animation: "slideUp 0.3s" }}>
            <div style={{ background: "#005c4b", color: "#fff", padding: "8px 12px",
              borderRadius: "10px 10px 2px 10px", fontSize: 12, maxWidth: "80%", display: "flex",
              alignItems: "center", gap: 6 }}>
              <span>📎</span> credit_report.pdf
            </div>
          </div>
        )}
        {phase > 0.5 && (
          <div style={{ display: "flex", justifyContent: "flex-start", animation: "slideUp 0.3s" }}>
            <div style={{ background: "#0f172a", color: "#e2e8f0", padding: "8px 12px",
              borderRadius: "10px 10px 10px 2px", fontSize: 12, maxWidth: "85%" }}>
              Got it! Analysing now... ⚡
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ScanningMockup({ phase }) {
  const lines = ["Reading 5 accounts...", "Checking payment history...", "Analyzing 7 inquiries...", "Cross-referencing bureau data..."];
  const show = Math.floor(phase * lines.length);
  return (
    <div style={{ width: 360, animation: "scaleIn 0.4s ease" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginBottom: 24 }}>
        <div style={{ width: 48, height: 48, borderRadius: "50%", border: "3px solid #1e293b",
          borderTopColor: "#10B981", animation: "spin 1s linear infinite" }} />
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#10B981" }}>AI Scanning</div>
          <div style={{ fontSize: 11, color: "#64748b" }}>Cost: £0.02 vs £15 human advisor</div>
        </div>
      </div>
      {lines.slice(0, show + 1).map((l, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8,
          animation: `slideInLeft 0.3s ease`, opacity: 1 }}>
          <span style={{ color: i < show ? "#10B981" : "#F59E0B", fontSize: 12 }}>
            {i < show ? "✓" : "⋯"}
          </span>
          <span style={{ fontSize: 13, color: "#94a3b8" }}>{l}</span>
        </div>
      ))}
    </div>
  );
}

function DiagnosisMockup({ phase }) {
  const show = Math.floor(phase * (ISSUES.length + 1));
  return (
    <div style={{ width: 380, animation: "scaleIn 0.4s ease" }}>
      <div style={{ background: "#0f172a", borderRadius: 12, padding: 14, marginBottom: 8,
        border: "1px solid #1e293b", display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ fontSize: 32, fontWeight: 900, color: "#EF4444" }}>528</div>
        <div>
          <div style={{ fontSize: 11, color: "#64748b" }}>Current score</div>
          <div style={{ fontSize: 11, color: "#EF4444" }}>122 pts below 650 threshold</div>
        </div>
      </div>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#f1f5f9", marginBottom: 6 }}>
        {ISSUES.length} fixable issues found
      </div>
      {ISSUES.slice(0, show).map((issue, i) => (
        <div key={i} style={{ background: "#0f172a", borderRadius: 8, padding: "10px 12px", marginBottom: 4,
          border: "1px solid #1e293b", animation: "slideInLeft 0.3s ease",
          display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: sevC[issue.sev] }} />
            <span style={{ fontSize: 12 }}>{issue.title}</span>
          </div>
          <span style={{ fontSize: 11, color: "#10B981", fontWeight: 700 }}>{issue.impact}</span>
        </div>
      ))}
    </div>
  );
}

function DisputeMockup({ phase }) {
  return (
    <div style={{ width: 400, animation: "scaleIn 0.4s ease" }}>
      <div style={{ background: "#0f172a", borderRadius: 12, padding: 18, border: "1px solid #1e293b",
        position: "relative", overflow: "hidden" }}>
        <div style={{ fontSize: 10, color: "#64748b", marginBottom: 8 }}>AUTO-DRAFTED · Dispute Letter</div>
        <div style={{ fontSize: 11, color: "#94a3b8", lineHeight: 1.7, fontFamily: "Newsreader, Georgia, serif" }}>
          To: Credit Information Bureau<br/>
          Re: Account #XXX-7821 — Disputed Write-Off<br/><br/>
          I formally dispute a ₹700 written-off balance reported on my credit file dated November 2024. This reporting is inaccurate because...
        </div>
        <div style={{ position: "absolute", left: 18, right: 18, top: 60,
          background: phase > 0.4 ? "rgba(245,158,11,0.15)" : "transparent",
          height: phase > 0.4 ? "40px" : "0px", transition: "all 0.5s", borderRadius: 4 }} />
        {phase > 0.7 && (
          <div style={{ marginTop: 14, padding: "8px 12px", background: "#064e3b", borderRadius: 8,
            display: "flex", alignItems: "center", gap: 8, animation: "slideUp 0.4s" }}>
            <span style={{ color: "#10B981" }}>✓</span>
            <span style={{ fontSize: 12, color: "#a7f3d0" }}>Filed with bureau · Resolution in 1–2 weeks</span>
          </div>
        )}
      </div>
    </div>
  );
}

function LendersMockup({ phase }) {
  return (
    <div style={{ width: 380, animation: "scaleIn 0.4s ease" }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#f1f5f9", marginBottom: 8 }}>Pre-screened lender match</div>
      {LENDERS.slice(0, Math.floor(phase * LENDERS.length) + 1).map((l, i) => (
        <div key={i} style={{ background: "#0f172a", borderRadius: 8, padding: "10px 12px", marginBottom: 4,
          border: `1px solid ${l.status === "go" ? "#065f46" : "#1e293b"}`, animation: "slideInLeft 0.3s ease" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700 }}>{l.name}</div>
              <div style={{ fontSize: 10, color: "#64748b" }}>{l.type}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: stC[l.status] }} />
              <span style={{ fontSize: 10, fontWeight: 700, color: stC[l.status] }}>{stL[l.status]}</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ flex: 1, height: 4, background: "#1e293b", borderRadius: 2 }}>
              <div style={{ width: `${l.approval}%`, height: "100%", background: l.approval > 70 ? "#10B981" : l.approval > 30 ? "#F59E0B" : "#475569", borderRadius: 2 }} />
            </div>
            <span style={{ fontSize: 10, color: "#94a3b8", fontWeight: 700 }}>{l.approval}%</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function ProductsMockup({ phase }) {
  return (
    <div style={{ width: 380, animation: "scaleIn 0.4s ease" }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#f1f5f9", marginBottom: 8 }}>Cross-sell journey</div>
      {PRODUCTS.slice(0, Math.floor(phase * PRODUCTS.length) + 1).map((p, i) => (
        <div key={i} style={{ background: "#0f172a", borderRadius: 10, padding: "12px 14px", marginBottom: 6,
          border: "1px solid #1e293b", display: "flex", alignItems: "center", gap: 12,
          animation: "slideInLeft 0.3s ease", opacity: p.locked ? 0.5 : 1 }}>
          <span style={{ fontSize: 22 }}>{p.icon}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{p.name}</div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>{p.impact}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 11, color: "#F59E0B", fontWeight: 700 }}>Agent earns</div>
            <div style={{ fontSize: 13, color: "#10B981", fontWeight: 800 }}>{p.earn}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ResultMockup({ phase }) {
  const score = 528 + Math.floor(phase * 119);
  return (
    <div style={{ textAlign: "center", animation: "scaleIn 0.4s ease" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 11, color: "#64748b" }}>Before</div>
          <div style={{ fontSize: 36, fontWeight: 900, color: "#EF4444" }}>528</div>
        </div>
        <div style={{ fontSize: 24, color: "#475569" }}>→</div>
        <div>
          <div style={{ fontSize: 11, color: "#10B981" }}>30 days later</div>
          <div style={{ fontSize: 48, fontWeight: 900, color: "#10B981",
            textShadow: "0 0 40px rgba(16,185,129,0.5)" }}>{score}</div>
        </div>
      </div>
      <div style={{ display: "inline-block", background: "#064e3b", padding: "8px 18px", borderRadius: 20,
        border: "1px solid #065f46" }}>
        <span style={{ color: "#a7f3d0", fontSize: 13, fontWeight: 700 }}>
          ✓ Above lendable threshold · Loan approved at 14%
        </span>
      </div>
      {phase > 0.7 && (
        <div style={{ marginTop: 16, fontSize: 12, color: "#F59E0B", animation: "slideUp 0.5s" }}>
          Agent earned <span style={{ fontWeight: 800 }}>₹2,840</span> across savings · card · loan
        </div>
      )}
    </div>
  );
}

// WhatsApp icon SVG
function WhatsAppIcon({ size = 18, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

// ─── Main Site ──────────────────────────────────────────────────────────────

export default function App() {
  return (
    <div style={{ background: "#020617", minHeight: "100vh", color: "#e2e8f0",
      fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Newsreader:ital,wght@0,400;0,600;1,400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { background: #020617; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideInLeft { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes slideInRight { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.92); } to { opacity: 1; transform: scale(1); } }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes glow { 0%,100% { box-shadow: 0 0 40px rgba(16,185,129,0.3); } 50% { box-shadow: 0 0 80px rgba(16,185,129,0.6); } }
        @keyframes pulse { 0%,100%{opacity:.4} 50%{opacity:1} }
        a { color: inherit; text-decoration: none; }
      `}</style>

      {/* Nav */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: "rgba(2,6,23,0.85)", backdropFilter: "blur(12px)", borderBottom: "1px solid #1e293b" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "14px 24px",
          display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 24, height: 24, borderRadius: 7, background: "linear-gradient(135deg, #10B981, #064e3b)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 900, color: "#022c22" }}>M</div>
            <span style={{ fontWeight: 800, fontSize: 17, letterSpacing: -0.5 }}>MyScore</span>
          </div>
          <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
            <a href="#how" style={{ color: "#94a3b8", fontSize: 13, fontWeight: 500 }}>How it works</a>
            <a href="#demo" style={{ color: "#94a3b8", fontSize: 13, fontWeight: 500 }}>Demo</a>
            <a href="#features" style={{ color: "#94a3b8", fontSize: 13, fontWeight: 500 }}>Features</a>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
              style={{ background: "#10B981", color: "#022c22", borderRadius: 8,
                padding: "8px 16px", fontSize: 13, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6 }}>
              <WhatsAppIcon size={14} color="#022c22" />
              Start on WhatsApp
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ paddingTop: 140, paddingBottom: 50, textAlign: "center",
        maxWidth: 760, margin: "0 auto", padding: "140px 24px 50px" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(16,185,129,0.1)",
          borderRadius: 20, padding: "5px 14px", marginBottom: 24, border: "1px solid #065f46" }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10B981", animation: "pulse 2s infinite" }} />
          <span style={{ color: "#a7f3d0", fontSize: 12, fontWeight: 600 }}>Live pilot in India · Built for the world</span>
        </div>

        <h1 style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.05, letterSpacing: -2.5, marginBottom: 20 }}>
          Fix your credit score.<br/>
          <span style={{ color: "#10B981" }}>Get the loan you deserve.</span>
        </h1>
        <p style={{ fontSize: 18, color: "#94a3b8", lineHeight: 1.6, maxWidth: 540, margin: "0 auto 32px",
          fontFamily: "Newsreader, Georgia, serif" }}>
          MyScore reads your credit report, finds what's hurting your score, fixes errors automatically, and tells you exactly which lender will approve you.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
            style={{ background: "#10B981", color: "#022c22", borderRadius: 10,
              padding: "14px 28px", fontSize: 15, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 8 }}>
            <WhatsAppIcon size={18} color="#022c22" />
            Start on WhatsApp
          </a>
          <button onClick={() => document.getElementById("demo")?.scrollIntoView({ behavior: "smooth" })}
            style={{ background: "transparent", color: "#94a3b8", border: "1px solid #1e293b",
              borderRadius: 10, padding: "14px 28px", fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
            Watch the demo ↓
          </button>
        </div>
      </section>

      {/* DEMO */}
      <section id="demo" style={{ maxWidth: 1100, margin: "0 auto", padding: "20px 24px 80px" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#10B981", letterSpacing: 2, textTransform: "uppercase" }}>Live Demo</span>
          <h2 style={{ fontSize: 36, fontWeight: 800, letterSpacing: -1, marginTop: 8 }}>See it work in 35 seconds.</h2>
          <p style={{ color: "#64748b", fontSize: 14, marginTop: 6 }}>A real credit repair journey, start to finish.</p>
        </div>
        <TourPlayer />
      </section>

      {/* Features */}
      <section id="features" style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 80px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>

          <div style={{ background: "#0f172a", borderRadius: 16, padding: "32px 28px", border: "1px solid #1e293b" }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: "#10B981", textTransform: "uppercase", letterSpacing: 1.5 }}>
              Cross-sell engine
            </span>
            <h3 style={{ fontSize: 22, fontWeight: 800, marginTop: 10, marginBottom: 14, letterSpacing: -0.5 }}>
              Every repair step is a product they need.
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {[
                { s: "Free diagnostic", e: "Hook" },
                { s: "Savings account", e: "₹150" },
                { s: "FD-backed card", e: "₹900" },
                { s: "3 months clean history", e: "Score ↑" },
                { s: "Real personal loan", e: "₹1,790" },
              ].map((x, i) => (
                <div key={i}>
                  <div style={{ background: "#020617", borderRadius: 8, padding: "11px 14px",
                    display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{x.s}</span>
                    <span style={{ fontSize: 11, color: "#10B981", fontWeight: 700 }}>{x.e}</span>
                  </div>
                  {i < 4 && <div style={{ textAlign: "center", fontSize: 14, color: "#1e293b" }}>↓</div>}
                </div>
              ))}
            </div>
            <p style={{ fontSize: 12, color: "#64748b", marginTop: 14, lineHeight: 1.6 }}>
              The journey is the monetisation. ₹2,840 in agent commissions per user, served at near-zero cost.
            </p>
          </div>

          <div style={{ background: "#0f172a", borderRadius: 16, padding: "32px 28px", border: "1px solid #1e293b" }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: "#F59E0B", textTransform: "uppercase", letterSpacing: 1.5 }}>
              Lender match
            </span>
            <h3 style={{ fontSize: 22, fontWeight: 800, marginTop: 10, marginBottom: 14, letterSpacing: -0.5 }}>
              Apply only where you'll win.
            </h3>
            <div style={{ marginBottom: 16 }}>
              <div style={{ background: "#020617", borderRadius: 8, padding: "12px 14px", marginBottom: 6,
                borderLeft: "3px solid #EF4444" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#EF4444", marginBottom: 3 }}>Without MyScore</div>
                <div style={{ fontSize: 12, color: "#94a3b8" }}>7 applications → 7 rejections → score drops 30 more pts</div>
              </div>
              <div style={{ background: "#020617", borderRadius: 8, padding: "12px 14px",
                borderLeft: "3px solid #10B981" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#10B981", marginBottom: 3 }}>With MyScore</div>
                <div style={{ fontSize: 12, color: "#94a3b8" }}>1 pre-screened application → approved → no inquiry damage</div>
              </div>
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Six criteria checked per lender:</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
              {["Min score threshold", "Income & employment", "Debt-to-income", "Geographic eligibility", "Inquiry frequency", "Account mix"].map((c, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 4, height: 4, borderRadius: "50%", background: "#10B981" }} />
                  <span style={{ fontSize: 11, color: "#94a3b8" }}>{c}</span>
                </div>
              ))}
            </div>
            <p style={{ fontSize: 12, color: "#64748b", marginTop: 14, lineHeight: 1.6 }}>
              Approval probability is data-driven against real lender criteria. Not a guess.
            </p>
          </div>
        </div>
      </section>

      {/* How */}
      <section id="how" style={{ maxWidth: 1100, margin: "0 auto", padding: "20px 24px 80px" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <h2 style={{ fontSize: 32, fontWeight: 800, letterSpacing: -1 }}>How MyScore works.</h2>
          <p style={{ color: "#64748b", fontSize: 14, marginTop: 6 }}>Five steps. No app to download. Available on WhatsApp.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
          {[
            { s: "📋", t: "Read", d: "Scans your full credit report in plain language." },
            { s: "🔧", t: "Repair", d: "Spots errors. Auto-drafts dispute letters." },
            { s: "🎯", t: "Plan", d: "Builds a 30-day recovery roadmap." },
            { s: "💳", t: "Build", d: "Products that grow your score over time." },
            { s: "✅", t: "Match", d: "Lenders that will actually approve you." },
          ].map((f, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>{f.s}</div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{f.t}</div>
              <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.5 }}>{f.d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Where we are */}
      <section style={{ maxWidth: 1100, margin: "0 auto", padding: "20px 24px 80px" }}>
        <div style={{ background: "#0f172a", borderRadius: 16, padding: "32px 28px", border: "1px solid #1e293b" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, alignItems: "center" }}>
            <div>
              <span style={{ fontSize: 10, fontWeight: 700, color: "#10B981", textTransform: "uppercase", letterSpacing: 1.5 }}>
                Where we are
              </span>
              <h3 style={{ fontSize: 22, fontWeight: 800, marginTop: 10, marginBottom: 14, letterSpacing: -0.5 }}>
                India is our beachhead.<br/>The pattern is regional.
              </h3>
              <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.7 }}>
                We're piloting in India — 270 million underserved consumers, mature bureau infrastructure, dominant agent networks, WhatsApp ubiquity. The same pattern repeats across South Asia, Southeast Asia, and Latin America: around 600 million people in markets that share India's mechanics.
              </p>
              <p style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6, marginTop: 10 }}>
                Africa's mobile-money credit ecosystem works differently — a separate product opportunity we're not addressing in this phase.
              </p>
            </div>
            <div>
              {[
                { region: "India (pilot live)", pop: "270M underserved", status: "active" },
                { region: "South Asia (PK, BD, LK)", pop: "200M underserved", status: "next" },
                { region: "Southeast Asia (ID, PH, VN)", pop: "200M+ underserved", status: "next" },
                { region: "Latin America (MX, CO, BR)", pop: "150M+ underserved", status: "future" },
              ].map((r, i) => (
                <div key={i} style={{ background: "#020617", borderRadius: 8, padding: "12px 14px", marginBottom: 6,
                  borderLeft: `3px solid ${r.status === "active" ? "#10B981" : r.status === "next" ? "#F59E0B" : "#475569"}`,
                  display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{r.region}</div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>{r.pop}</div>
                  </div>
                  {r.status === "active" && (
                    <span style={{ fontSize: 10, fontWeight: 700, color: "#10B981", background: "rgba(16,185,129,0.1)",
                      padding: "3px 10px", borderRadius: 12 }}>LIVE</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ maxWidth: 1100, margin: "0 auto", padding: "20px 24px 80px" }}>
        <div style={{ background: "linear-gradient(135deg, #064e3b 0%, #022c22 100%)", borderRadius: 20,
          padding: "56px 32px", textAlign: "center", border: "1px solid #065f46" }}>
          <h2 style={{ fontSize: 30, fontWeight: 800, letterSpacing: -1, marginBottom: 12 }}>
            Get your free credit health check.
          </h2>
          <p style={{ color: "#a7f3d0", fontSize: 15, maxWidth: 480, margin: "0 auto 28px" }}>
            Send your credit report on WhatsApp. We'll tell you what's wrong, how to fix it, and which lender will say yes — in under 60 seconds.
          </p>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
            style={{ background: "#fff", color: "#022c22", borderRadius: 12,
              padding: "16px 36px", fontSize: 15, fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 10 }}>
            <WhatsAppIcon size={20} color="#022c22" />
            Start on WhatsApp →
          </a>
          <div style={{ fontSize: 11, color: "#a7f3d0", marginTop: 14, opacity: 0.7 }}>
            Free analysis · No app download · Reply in under 60 seconds
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid #1e293b", padding: "24px", textAlign: "center" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 6 }}>
          <div style={{ width: 18, height: 18, borderRadius: 5, background: "linear-gradient(135deg, #10B981, #064e3b)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 900, color: "#022c22" }}>M</div>
          <span style={{ fontSize: 13, fontWeight: 700 }}>MyScore</span>
        </div>
        <p style={{ fontSize: 11, color: "#475569" }}>Fix your credit. Build your future. Piloting in India, building for the region.</p>
      </footer>

      {/* Floating WhatsApp button */}
      <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
        style={{ position: "fixed", bottom: 24, right: 24, width: 56, height: 56, borderRadius: "50%",
          background: "#25D366", display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 8px 30px rgba(37,211,102,0.4)", zIndex: 99, animation: "float 3s ease-in-out infinite" }}>
        <WhatsAppIcon size={28} color="#fff" />
      </a>
    </div>
  );
}
