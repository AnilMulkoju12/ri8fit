import { useState, useEffect, useRef } from "react";

/* ══════════════════════════════════════════════════════════════
   COMPLETE DESIGN SYSTEM — Every token defined, zero undefined refs
   Theme: Deep Slate/Navy · Teal · Amber · Perfect contrast
══════════════════════════════════════════════════════════════ */
const T = {
  bg0: "#0f172a",
  bg1: "#111827",
  bg2: "#1f2937",
  bgGlass: "rgba(17,24,39,0.8)",

  border: "#1f2937",
  borderM: "#374151",

  teal: "#3b82f6",
  tealL: "#60a5fa",
  tealD: "#2563eb",
  tealGlow: "rgba(59,130,246,0.25)",
  tealBg: "rgba(59,130,246,0.1)",
  tealBd: "rgba(59,130,246,0.35)",

  amber: "#14b8a6",
  amberL: "#2dd4bf",
  amberD: "#0f766e",
  amberBg: "rgba(20,184,166,0.1)",
  amberBd: "rgba(20,184,166,0.35)",

  emerald: "#22c55e",
  emeraldL: "#4ade80",
  emeraldBg: "rgba(34,197,94,0.1)",
  emeraldBd: "rgba(34,197,94,0.35)",

  textPrimary: "#f9fafb",
  textSecond: "#9ca3af",
  textMuted: "#6b7280",
  textInvert: "#ffffff",

  sans: "'Inter', 'Poppins', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'JetBrains Mono', monospace",
};
/* ══════════════════════════════════════════════════════════════
   AURORA CANVAS — animated wave background
══════════════════════════════════════════════════════════════ */
function AuroraCanvas() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let W, H, t = 0, raf;
    const resize = () => {
      W = c.width  = window.innerWidth;
      H = c.height = Math.min(window.innerHeight, 800);
    };
    const WAVES = [
      { amp:.36, freq:.00055, phase:0,    rgb:[14,165,233],   a:.10 },
      { amp:.24, freq:.00085, phase:1.3,  rgb:[245,158,11],   a:.07 },
      { amp:.20, freq:.00045, phase:2.5,  rgb:[139,92,246],   a:.06 },
      { amp:.15, freq:.00100, phase:0.8,  rgb:[16,185,129],   a:.05 },
    ];
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      WAVES.forEach(({ amp, freq, phase, rgb: [r, g, b], a }) => {
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 5) {
          const y = H * .5
            + Math.sin(x * freq + t + phase) * H * amp
            + Math.cos(x * freq * .4 + t * .7 + phase) * H * .07;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
        const g2 = ctx.createLinearGradient(0, 0, 0, H);
        g2.addColorStop(0, `rgba(${r},${g},${b},${a})`);
        g2.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = g2; ctx.fill();
      });
      t += 0.0035;
      raf = requestAnimationFrame(draw);
    };
    resize(); draw();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return (
    <canvas ref={ref} style={{
      position:"fixed", top:0, left:0, width:"100%",
      zIndex:0, pointerEvents:"none", opacity:.85,
    }} />
  );
}

/* ══════════════════════════════════════════════════════════════
   PARTICLE FIELD — mouse-interactive neural net
══════════════════════════════════════════════════════════════ */
function ParticleField() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let W, H, pts, mouse = { x:-9999, y:-9999 }, raf;
    const resize = () => { W = c.width = window.innerWidth; H = c.height = window.innerHeight; };
    const mk = () => ({
      x: Math.random()*W, y: Math.random()*H,
      vx:(Math.random()-.5)*.38, vy:(Math.random()-.5)*.38,
      r: Math.random()*1.4+.4,
      hue: [197, 45, 160, 150][Math.floor(Math.random()*4)],
      life: Math.random()*Math.PI*2, spd: .005+Math.random()*.009,
    });
    const init = () => { pts = Array.from({ length:72 }, mk); };
    const draw = () => {
      ctx.clearRect(0,0,W,H);
      pts.forEach((p, i) => {
        p.life += p.spd;
        const a = .18 + .28*Math.sin(p.life);
        const dx = p.x-mouse.x, dy = p.y-mouse.y, d = Math.hypot(dx,dy);
        if (d < 115) { p.vx += (dx/d)*.055; p.vy += (dy/d)*.055; }
        p.vx *= .996; p.vy *= .996;
        p.x += p.vx; p.y += p.vy;
        if (p.x<0||p.x>W) p.vx *= -1;
        if (p.y<0||p.y>H) p.vy *= -1;
        const gr = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*5);
        gr.addColorStop(0, `hsla(${p.hue},72%,62%,${a})`);
        gr.addColorStop(1, `hsla(${p.hue},72%,62%,0)`);
        ctx.beginPath(); ctx.fillStyle=gr;
        ctx.arc(p.x,p.y,p.r*5,0,Math.PI*2); ctx.fill();
        for (let j=i+1;j<pts.length;j++) {
          const q=pts[j], cd=Math.hypot(p.x-q.x,p.y-q.y);
          if (cd < 125) {
            ctx.beginPath();
            ctx.strokeStyle=`hsla(${p.hue},62%,58%,${.09*(1-cd/125)})`;
            ctx.lineWidth=.55; ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke();
          }
        }
      });
      raf = requestAnimationFrame(draw);
    };
    const mv = e => { mouse.x=e.clientX; mouse.y=e.clientY; };
    const ml = () => { mouse.x=-9999; mouse.y=-9999; };
    resize(); init(); draw();
    window.addEventListener("resize", () => { resize(); init(); });
    window.addEventListener("mousemove", mv);
    window.addEventListener("mouseleave", ml);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", mv);
      window.removeEventListener("mouseleave", ml);
    };
  }, []);
  return <canvas ref={ref} style={{ position:"fixed",inset:0,zIndex:0,pointerEvents:"none",opacity:.5 }} />;
}

/* ══════════════════════════════════════════════════════════════
   BACKGROUND BLOBS + GRID
══════════════════════════════════════════════════════════════ */
function SceneBG() {
  return (
    <div style={{ position:"fixed",inset:0,zIndex:0,pointerEvents:"none",overflow:"hidden" }}>
      {[
        { w:"65vw",h:"65vw", top:"-20%",left:"-14%", c:`radial-gradient(circle,rgba(14,165,233,.09),transparent 68%)`, an:"scBl1 25s ease-in-out infinite" },
        { w:"52vw",h:"52vw", bottom:"-16%",right:"-12%", c:`radial-gradient(circle,rgba(245,158,11,.07),transparent 68%)`, an:"scBl2 31s ease-in-out infinite" },
        { w:"38vw",h:"38vw", top:"38%",left:"54%", c:`radial-gradient(circle,rgba(139,92,246,.06),transparent 68%)`, an:"scBl3 20s ease-in-out infinite" },
        { w:"26vw",h:"26vw", top:"12%",right:"16%", c:`radial-gradient(circle,rgba(16,185,129,.05),transparent 68%)`, an:"scBl4 23s ease-in-out infinite" },
      ].map((b,i) => (
        <div key={i} style={{
          position:"absolute", width:b.w, height:b.h,
          top:b.top, bottom:b.bottom, left:b.left, right:b.right,
          borderRadius:"50%", background:b.c, animation:b.an,
        }} />
      ))}
      {/* dot grid */}
      <div style={{
        position:"absolute", inset:0,
        backgroundImage:`radial-gradient(circle, rgba(255,255,255,.06) 1px, transparent 1px)`,
        backgroundSize:"44px 44px",
        maskImage:"radial-gradient(ellipse 80% 80% at 50% 50%, black, transparent)",
        WebkitMaskImage:"radial-gradient(ellipse 80% 80% at 50% 50%, black, transparent)",
      }} />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   HOOKS
══════════════════════════════════════════════════════════════ */
function useInView(thresh = .12) {
  const ref = useRef();
  const [v, setV] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold: thresh });
    if (ref.current) o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return [ref, v];
}

function useCounter(target, dur = 1800, go = false) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!go) return;
    let t0 = null;
    const step = ts => {
      if (!t0) t0 = ts;
      const p = Math.min((ts-t0)/dur, 1);
      setV(Math.floor((1-Math.pow(1-p,3))*target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [go, target, dur]);
  return v;
}

function useTypewriter(words, spd=72, pause=2200) {
  const [disp,setDisp] = useState("");
  const [wi,setWi] = useState(0);
  const [ci,setCi] = useState(0);
  const [del,setDel] = useState(false);
  useEffect(() => {
    const w = words[wi];
    const t = setTimeout(() => {
      if (!del) {
        setDisp(w.slice(0,ci+1));
        if (ci+1 === w.length) setTimeout(() => setDel(true), pause);
        else setCi(c => c+1);
      } else {
        setDisp(w.slice(0,ci-1));
        if (ci-1 === 0) { setDel(false); setWi(w => (w+1)%words.length); setCi(0); }
        else setCi(c => c-1);
      }
    }, del ? spd/2 : spd);
    return () => clearTimeout(t);
  }, [ci, del, wi, words, spd, pause]);
  return disp;
}

/* ══════════════════════════════════════════════════════════════
   UI PRIMITIVES — all tokens fully defined
══════════════════════════════════════════════════════════════ */
const Chip = ({ children, color = T.teal, style: s = {} }) => (
  <span style={{
    display:"inline-flex", alignItems:"center", gap:".42rem",
    background:`${color}14`, color,
    border:`1px solid ${color}44`,
    fontSize:".62rem", fontWeight:700, letterSpacing:".11em", textTransform:"uppercase",
    padding:".28rem .88rem", borderRadius:20, fontFamily:T.mono, ...s,
  }}>
    <span style={{
      width:5, height:5, borderRadius:"50%",
      background:color, boxShadow:`0 0 7px ${color}`,
      display:"inline-block", animation:"ri8Pulse 2s ease-in-out infinite",
    }} />
    {children}
  </span>
);

function GCard({ children, style: s = {}, glow = T.teal, onClick }) {
  const [h, setH] = useState(false);
  return (
    <div
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} onClick={onClick}
      style={{
        background: h ? "rgba(255,255,255,0.055)" : T.bgGlass,
        border: `1px solid ${h ? glow+"55" : T.border}`,
        borderRadius: 18,
        backdropFilter: "blur(22px)",
        WebkitBackdropFilter: "blur(22px)",
        transition: "all .32s cubic-bezier(.4,0,.2,1)",
        transform: h ? "translateY(-6px) scale(1.012)" : "none",
        boxShadow: h ? `0 22px 48px ${glow}22, 0 0 0 1px ${glow}1a` : "none",
        position:"relative", overflow:"hidden",
        cursor: onClick ? "pointer" : "default",
        ...s,
      }}
    >
      {h && <div style={{ position:"absolute",inset:0, background:`radial-gradient(ellipse at 50% 0%,${glow}0d,transparent 62%)`, pointerEvents:"none" }} />}
      {children}
    </div>
  );
}

function PrimaryBtn({ children, onClick, style: s = {} }) {
  const [h, setH] = useState(false);
  return (
    <button
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} onClick={onClick}
      style={{
        background: h
          ? `linear-gradient(135deg,${T.tealL},${T.amberL})`
          : `linear-gradient(135deg,${T.teal},${T.amber})`,
        color: T.textInvert,
        border:"none", padding:".72rem 1.88rem", borderRadius:9,
        cursor:"pointer", fontFamily:T.sans, fontWeight:700, fontSize:".87rem",
        transition:"all .24s",
        transform: h ? "translateY(-2px)" : "none",
        boxShadow: h ? `0 8px 28px ${T.tealGlow}` : "none",
        display:"inline-flex", alignItems:"center", gap:".45rem",
        letterSpacing:".02em", ...s,
      }}
    >{children}</button>
  );
}

function OutlineBtn({ children, onClick, style: s = {} }) {
  const [h, setH] = useState(false);
  return (
    <button
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} onClick={onClick}
      style={{
        background:"transparent",
        color: h ? T.tealL : T.teal,
        border:`1.5px solid ${h ? T.tealL : T.teal}`,
        padding:".72rem 1.88rem", borderRadius:9,
        cursor:"pointer", fontFamily:T.sans, fontWeight:700, fontSize:".87rem",
        transition:"all .24s",
        transform: h ? "translateY(-2px)" : "none",
        display:"inline-flex", alignItems:"center", gap:".45rem",
        letterSpacing:".02em", ...s,
      }}
    >{children}</button>
  );
}

/* ══════════════════════════════════════════════════════════════
   SVG SKILL RADAR
══════════════════════════════════════════════════════════════ */
function SkillRadar({ scores, color }) {
  const skills = ["SDTM","ADaM","SAS","CDISC","CDM","NLP"];
  const N = skills.length, cx=120, cy=120, R=82;
  const pts = scores.map((_, i) => {
    const a = Math.PI*2/N*i - Math.PI/2;
    const r = R*scores[i]/100;
    return [cx + r*Math.cos(a), cy + r*Math.sin(a)];
  });
  const d = pts.map((p,i) => `${i===0?"M":"L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ")+"Z";
  const webs = [.2,.4,.6,.8,1].map(s =>
    scores.map((_,i) => {
      const a = Math.PI*2/N*i - Math.PI/2;
      return [cx + R*s*Math.cos(a), cy + R*s*Math.sin(a)];
    })
  );
  return (
    <svg width={240} height={240} viewBox="0 0 240 240">
      {webs.map((w,i) => (
        <polygon key={i} points={w.map(p=>p.join(",")).join(" ")}
          fill="none" stroke={`rgba(14,165,233,${.07+i*.035})`} strokeWidth=".8" />
      ))}
      {skills.map((_,i) => {
        const a = Math.PI*2/N*i - Math.PI/2;
        return <line key={i} x1={cx} y1={cy} x2={cx+R*Math.cos(a)} y2={cy+R*Math.sin(a)}
          stroke="rgba(14,165,233,.14)" strokeWidth=".8" />;
      })}
      <path d={d} fill={`${color}24`} stroke={color} strokeWidth="1.6" strokeLinejoin="round"
        style={{ transition:"all .72s cubic-bezier(.4,0,.2,1)" }} />
      {pts.map((p,i) => <circle key={i} cx={p[0]} cy={p[1]} r="3.2" fill={color}
        style={{ filter:`drop-shadow(0 0 4px ${color})` }} />)}
      {skills.map((s,i) => {
        const a = Math.PI*2/N*i - Math.PI/2;
        const x = cx + (R+16)*Math.cos(a), y = cy + (R+16)*Math.sin(a);
        return <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="central"
          fill={T.textSecond} fontSize="8.5" fontFamily={T.mono}>{s}</text>;
      })}
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   LIVE FEED TICKER
══════════════════════════════════════════════════════════════ */
function LiveFeed() {
  const events = [
    "✓ SDTM Programmer matched — Mumbai",
    "⚡ 3 CDM profiles evaluated",
    "✓ ADaM Specialist placed — London",
    "⚡ SkillEval report generated",
    "✓ Biostatistician shortlisted — Remote",
    "✓ Clinical PM matched — Hyderabad",
  ];
  const [fi, setFi] = useState(0);
  const [ff, setFf] = useState(true);
  useEffect(() => {
    const t = setInterval(() => {
      setFf(false);
      setTimeout(() => { setFi(i => (i+1)%events.length); setFf(true); }, 280);
    }, 2700);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{
      display:"flex", alignItems:"center", gap:".55rem",
      padding:".58rem .85rem",
      background:"rgba(0,0,0,.35)", borderRadius:8,
    }}>
      <div style={{
        width:6, height:6, borderRadius:"50%",
        background:T.emerald, boxShadow:`0 0 8px ${T.emerald}`,
        flexShrink:0, animation:"ri8Pulse 1.5s ease-in-out infinite",
      }} />
      <span style={{
        fontSize:".64rem", fontFamily:T.mono, color:T.emeraldL,
        opacity:ff?1:0, transition:"opacity .28s",
        whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis",
      }}>{events[fi]}</span>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   AI ENGINE CARD (hero right panel)
══════════════════════════════════════════════════════════════ */
function AIEngineCard() {
  const modNames   = ["SkillIntel","SkillREQ","SkillEval"];
  const modColors  = [T.teal, T.amber, T.emerald];
  const radarSets  = [
    [92,87,78,91,65,55],
    [76,94,55,72,88,60],
    [88,71,95,67,82,79],
  ];
  const [active, setActive] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setActive(a => (a+1)%3), 2800);
    return () => clearInterval(t);
  }, []);

  const col = modColors[active];
  const scores = radarSets[active];

  return (
    <GCard glow={T.teal} style={{ padding:"1.65rem",marginTop:"-70px" }}>
      {/* header */}
      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"1.2rem" }}>
        <div>
          <div style={{ fontFamily:T.sans,fontWeight:800,color:T.textPrimary,fontSize:".9rem",letterSpacing:"-.01em" }}>
            Ri8FIT AI Engine
          </div>
          <div style={{ fontSize:".58rem",color:T.textSecond,fontFamily:T.mono,letterSpacing:".06em" }}>
            NLP · Matching · Evaluation
          </div>
        </div>
        <div style={{ display:"flex",gap:".32rem" }}>
          {[T.rose,T.amber,T.emerald].map((c,i) => (
            <div key={i} style={{ width:8,height:8,borderRadius:"50%",background:c,boxShadow:`0 0 7px ${c}` }} />
          ))}
        </div>
      </div>

      {/* module tabs */}
      <div style={{ display:"flex",gap:".4rem",marginBottom:"1.2rem" }}>
        {modNames.map((m,i) => (
          <div key={m} onClick={() => setActive(i)} style={{
            flex:1, textAlign:"center", padding:".44rem .2rem",
            borderRadius:8, cursor:"pointer",
            background: active===i ? `${modColors[i]}18` : "transparent",
            border: `1px solid ${active===i ? modColors[i]+"55" : T.border}`,
            transition:"all .26s",
            fontSize:".63rem", fontWeight:700, fontFamily:T.mono,
            color: active===i ? modColors[i] : T.textMuted,
          }}>{m}</div>
        ))}
      </div>

      {/* radar + bars */}
      <div style={{
        display:"flex", gap:"1rem", alignItems:"center",
        background:"rgba(0,0,0,.28)", borderRadius:12,
        padding:"1rem", marginBottom:".82rem",
      }}>
        <div style={{ flexShrink:0 }}>
          <SkillRadar key={active} scores={scores} color={col} />
        </div>
        <div style={{ flex:1,display:"flex",flexDirection:"column",gap:".36rem" }}>
          {["SDTM","ADaM","SAS","CDM","CDISC","NLP"].map((s,i) => (
            <div key={s}>
              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:".13rem" }}>
                <span style={{ fontSize:".58rem",color:T.textSecond,fontFamily:T.mono }}>{s}</span>
                <span style={{ fontSize:".58rem",color:col,fontFamily:T.mono }}>{scores[i]}%</span>
              </div>
              <div style={{ height:3,background:"rgba(255,255,255,.05)",borderRadius:4,overflow:"hidden" }}>
                <div style={{
                  height:"100%", borderRadius:4,
                  background:`linear-gradient(90deg,${col},${col}88)`,
                  width:`${scores[i]}%`,
                  transition:"width .72s cubic-bezier(.4,0,.2,1)",
                  boxShadow:`0 0 6px ${col}55`,
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <LiveFeed />
    </GCard>
  );
}

/* ══════════════════════════════════════════════════════════════
   STAT STRIP
══════════════════════════════════════════════════════════════ */
function StatStrip() {
  const [ref, iv] = useInView(.22);
  const [go, setGo] = useState(false);
  useEffect(() => { if (iv) setGo(true); }, [iv]);
  const v1 = useCounter(5000, 1900, go);
  const v2 = useCounter(72,   1600, go);
  const v3 = useCounter(300,  2100, go);

  const stats = [
    { val:`${v1}+`, label:"Verified Experts",   color:T.tealL   },
    { val:`${v2}hr`,label:"Avg AI Match Time",  color:T.amberL  },
    { val:`${v3}+`, label:"Companies Served",   color:T.emeraldL},
    { val:"3",      label:"AI Modules",         color:T.emeraldL  },
  ];
  return (
    <div ref={ref} style={{
      display:"grid", gridTemplateColumns:"repeat(4,1fr)",
      background:T.bgGlass, border:`1px solid ${T.border}`,
      borderRadius:18, backdropFilter:"blur(18px)",
      WebkitBackdropFilter:"blur(18px)",
      marginTop:"4.5rem", overflow:"hidden",
    }}>
      {stats.map((s, i) => (
        <div key={i} style={{
          textAlign:"center", padding:"1.7rem 1rem",
          borderRight: i<3 ? `1px solid ${T.border}` : "none",
        }}>
          <div style={{
            fontSize:"2.1rem", fontWeight:800, fontFamily:T.sans,
            background:`linear-gradient(135deg,${s.color},rgba(255,255,255,.9))`,
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
            lineHeight:1, marginBottom:".3rem",
          }}>{s.val}</div>
          <div style={{ fontSize:".66rem",color:T.textSecond,fontFamily:T.mono,letterSpacing:".08em",textTransform:"uppercase" }}>
            {s.label}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   NAV
══════════════════════════════════════════════════════════════ */
function Nav({ page, go }) {
  const [sc, setSc] = useState(false);
  useEffect(() => {
    const fn = () => setSc(window.scrollY > 38);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <nav style={{
      position:"fixed", top:0, left:0, right:0, zIndex:500,
      background: sc ? "rgba(8,13,20,.92)" : "transparent",
      backdropFilter: sc ? "blur(24px)" : "none",
      WebkitBackdropFilter: sc ? "blur(24px)" : "none",
      borderBottom: sc ? `1px solid ${T.border}` : "1px solid transparent",
      transition:"all .38s",
    }}>
      <div style={{
        maxWidth:1260, margin:"0 auto", padding:"0 2rem",
        height:70, display:"flex", alignItems:"center", justifyContent:"space-between",
      }}>
        {/* Logo */}
        <div style={{ display:"flex",alignItems:"center",gap:".78rem",cursor:"pointer" }} onClick={() => go("home")}>
          <div style={{
            width:40, height:40, borderRadius:11,
            background:`linear-gradient(135deg,${T.teal},${T.amber})`,
            display:"flex", alignItems:"center", justifyContent:"center",
            boxShadow:`0 0 22px ${T.tealGlow}`, position:"relative",
          }}>
            <span style={{ color:T.textInvert,fontWeight:900,fontSize:".95rem",fontFamily:T.sans }}>R8</span>
            <div style={{ position:"absolute",inset:-1,borderRadius:12,border:"1px solid rgba(255,255,255,.2)" }} />
          </div>
          <div>
            <div style={{ fontFamily:T.sans,fontSize:"1.3rem",fontWeight:800,color:T.textPrimary,lineHeight:1,letterSpacing:"-.03em" }}>
              Ri8<span style={{
                background:`linear-gradient(135deg,${T.tealL},${T.amberL})`,
                WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
              }}>FIT</span>
            </div>
            <div style={{ fontSize:".5rem",color:T.textMuted,letterSpacing:".14em",textTransform:"uppercase",fontFamily:T.mono }}>
              by Invotrx Global
            </div>
          </div>
        </div>

        {/* Links */}
        <div style={{ display:"flex",gap:"2.2rem" }}>
          {["Platform","Solutions","Pricing","About"].map(l => (
            <span key={l} style={{
              color: page===l ? T.tealL : T.textSecond,
              fontSize:".84rem", fontWeight:600, cursor:"pointer",
              fontFamily:T.sans, transition:"color .2s",
            }}
              onMouseEnter={e => e.currentTarget.style.color = T.tealL}
              onMouseLeave={e => e.currentTarget.style.color = page===l ? T.tealL : T.textSecond}
              onClick={() => go(l)}
            >{l}</span>
          ))}
        </div>

        <div style={{ display:"flex",gap:".75rem",alignItems:"center" }}>
          <span style={{ color:T.textSecond,fontSize:".82rem",cursor:"pointer",fontFamily:T.sans,transition:"color .2s" }}
            onMouseEnter={e => e.currentTarget.style.color = T.textPrimary}
            onMouseLeave={e => e.currentTarget.style.color = T.textSecond}
          >Sign In</span>
          <PrimaryBtn style={{ padding:".5rem 1.35rem",fontSize:".8rem" }}>Get Demo →</PrimaryBtn>
        </div>
      </div>
    </nav>
  );
}

/* ══════════════════════════════════════════════════════════════
   HERO
══════════════════════════════════════════════════════════════ */
function Hero({ go }) {
  const typed = useTypewriter(
    ["Clinical Talent","SDTM Experts","ADaM Specialists","CDM Managers","Biostatisticians"],
    70, 2100
  );

  return (
    <section style={{
      minHeight:"100vh", display:"flex", alignItems:"center",
      padding:"9rem 2rem 5rem", position:"relative", zIndex:1,
    }}>
      <div style={{ maxWidth:1260,margin:"0 auto",width:"100%" }}>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"5rem",alignItems:"center" }}>

          {/* LEFT */}
          <div style={{ animation:"ri8FadeUp .8s ease both" }}>
            {/* Invotrx badge */}
            <div style={{ marginBottom:"1.4rem" }}>
              <span style={{
                display:"inline-flex", alignItems:"center", gap:".55rem",
                background:T.amberBg, border:`1px solid ${T.amberBd}`,
                borderRadius:20, padding:".3rem .95rem",
                fontSize:".66rem", color:T.amberL, fontFamily:T.mono,
                letterSpacing:".1em", textTransform:"uppercase",
              }}>
                <span style={{
                  width:5, height:5, borderRadius:"50%",
                  background:T.amber, boxShadow:`0 0 7px ${T.amber}`,
                  display:"inline-block", animation:"ri8Pulse 1.8s ease-in-out infinite",
                }} />
                An Invotrx Global Initiative
              </span>
            </div>

            <div style={{ marginBottom:"1.2rem" }}>
              <Chip>AI · NLP · Clinical Intelligence</Chip>
            </div>

            <h1 style={{
              fontFamily:T.sans, fontSize:"clamp(2.5rem,5.2vw,4rem)",
              fontWeight:800, lineHeight:1.08, color:T.textPrimary,
              marginBottom:"1rem", letterSpacing:"-.04em",
            }}>
              AI-Powered<br />
              <span style={{
                background:`linear-gradient(135deg,${T.teal},${T.amber},${T.emeraldL})`,
                WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
                backgroundSize:"200%", animation:"ri8Grad 5s ease infinite",
              }}>Talent Intelligence</span><br />
              Platform
            </h1>

            {/* Typewriter */}
            <div style={{ display:"flex",alignItems:"center",gap:".7rem",marginBottom:"1.4rem" }}>
              <span style={{ color:T.textSecond,fontSize:"1rem",fontFamily:T.sans }}>Find your</span>
              <span style={{
                fontFamily:T.sans, fontSize:"1.05rem", fontWeight:700,
                color:T.tealL, minWidth:210, display:"inline-block",
              }}>
                {typed}
                <span style={{ animation:"ri8Blink 1s step-end infinite",color:T.teal }}>|</span>
              </span>
            </div>

            <p style={{
              fontSize:".94rem", color:T.textSecond, lineHeight:1.85,
              maxWidth:470, marginBottom:"2.3rem", fontFamily:T.sans,
            }}>
              Our AI and NLP platform instantly connects{" "}
              <span style={{ color:T.tealL,fontWeight:600 }}>pre-vetted global expertise</span>{" "}
              to your on-demand clinical resource needs — faster, smarter, and more precise than traditional staffing.
            </p>

            <div style={{ display:"flex",gap:".9rem",flexWrap:"wrap" }}>
              <PrimaryBtn onClick={() => go("Solutions")}>Explore Platform ↓</PrimaryBtn>
              <OutlineBtn>Watch Demo →</OutlineBtn>
            </div>

            <div style={{ display:"flex",gap:"1.4rem",marginTop:"2rem",flexWrap:"wrap" }}>
              {["CDISC Verified","ISO 27001","GDPR Compliant"].map(b => (
                <div key={b} style={{ display:"flex",alignItems:"center",gap:".38rem" }}>
                  <span style={{ color:T.emerald,fontSize:".7rem" }}>✓</span>
                  <span style={{ color:T.textMuted,fontSize:".69rem",fontFamily:T.mono,letterSpacing:".06em" }}>{b}</span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT */}
          <div style={{ animation:"ri8FadeUp .8s ease .15s both" }}>
            <AIEngineCard />
          </div>
        </div>

        <StatStrip />
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   WHY RI8FIT
══════════════════════════════════════════════════════════════ */
function WhySection() {
  const [ref, iv] = useInView(.1);
  const pts = [
    { icon:"🧠", title:"AI + NLP Engine",     desc:"Proprietary NLP understands SDTM, ADaM, CDISC, and regulatory nuances — not just keywords.",  color:T.teal,    bg:T.tealBg,    bd:T.tealBd   },
    { icon:"⚡", title:"72-Hour Matching",     desc:"Pre-vetted global clinical experts connected to your on-demand needs in under 72 hours.",        color:T.amber,   bg:T.amberBg,   bd:T.amberBd  },
    { icon:"🌍", title:"Global Talent Pool",   desc:"5,000+ verified professionals across India, US, UK, EU, and APAC — ready to mobilize.",          color:T.emerald, bg:T.emeraldBg, bd:T.emeraldBd},
    { icon:"🎯", title:"Precision Fit",        desc:"Multi-dimensional scoring: CDISC depth, regulatory awareness, domain fit — beyond experience.",   color:T.violet,  bg:T.violetBg,  bd:T.violetBd },
  ];
  return (
    <section ref={ref} style={{ padding:"7rem 2rem",position:"relative",zIndex:1 }}>
      <div style={{ maxWidth:1260,margin:"0 auto" }}>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"5.5rem",alignItems:"center" }}>
          <div>
            <Chip color={T.amber}>Why Ri8FIT?</Chip>
            <h2 style={{
              fontFamily:T.sans, fontSize:"clamp(1.9rem,3.8vw,2.9rem)",
              fontWeight:800, color:T.textPrimary,
              margin:"1rem 0 1.1rem", lineHeight:1.15, letterSpacing:"-.03em",
            }}>
              Not Just Staffing.<br />
              <span style={{ color:T.tealL }}>Intelligence.</span>
            </h2>
            <p style={{ color:T.textSecond,lineHeight:1.85,fontSize:".93rem",marginBottom:"2rem",fontFamily:T.sans }}>
              Our AI and NLP platform addresses talent acquisition challenges through three specialized modules — optimizing every dimension of clinical talent placement.
            </p>
            <PrimaryBtn>See How It Works →</PrimaryBtn>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem" }}>
            {pts.map((p, i) => (
              <GCard key={i} glow={p.color} style={{
                padding:"1.5rem",
                opacity:iv?1:0, transform:iv?"translateY(0)":"translateY(26px)",
                transition:`all .55s cubic-bezier(.4,0,.2,1) ${i*.1}s`,
              }}>
                <div style={{
                  width:44, height:44, borderRadius:11,
                  background:p.bg, border:`1px solid ${p.bd}`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:"1.25rem", marginBottom:".9rem",
                }}>{p.icon}</div>
                <div style={{ fontWeight:700,color:T.textPrimary,fontSize:".86rem",marginBottom:".4rem",fontFamily:T.sans }}>{p.title}</div>
                <p style={{ color:T.textSecond,fontSize:".75rem",lineHeight:1.7,fontFamily:T.sans }}>{p.desc}</p>
              </GCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   AI MODULES
══════════════════════════════════════════════════════════════ */
const MODS = [
  { num:"01", name:"SkillIntel", tag:"Intelligent Profile Matching",  desc:"An intelligent platform that efficiently matches candidate profiles with extensive client parameters and captures the right expertise.",              icon:"🧠", color:T.teal,    bg:T.tealBg,    bd:T.tealBd,    features:["AI profile-to-parameter matching","CDISC skill fingerprinting","Real-time candidate scoring","Competency gap mapping","Multi-dimensional ranking"] },
  { num:"02", name:"SkillREQ",   tag:"Job Requirement Intelligence",   desc:"An intelligent platform that fine-tunes your job needs to match with top-line candidates using NLP-driven requirement parsing.",                       icon:"🎯", color:T.amber,   bg:T.amberBg,   bd:T.amberBd,   features:["NLP-powered JD parsing","Auto-requirement refinement","Benchmark calibration","Multi-region optimization","Instant shortlisting"] },
  { num:"03", name:"SkillEval",  tag:"Functional Skill Assessment",    desc:"An assessment platform to evaluate an individual's functional skills along with comprehensive skill gap analysis.",                                    icon:"📊", color:T.emerald, bg:T.emeraldBg, bd:T.emeraldBd, features:["Domain-specific evaluations","Automated skill gap reports","SDTM / ADaM / CDM tests","Continuous learning paths","Regulatory readiness scoring"] },
];

function ModulesSection() {
  const [active, setActive] = useState(0);
  const [ref, iv] = useInView(.08);
  const m = MODS[active];

  return (
    <section ref={ref} style={{ padding:"7rem 2rem",position:"relative",zIndex:1 }}>
      <div style={{ maxWidth:1260,margin:"0 auto" }}>
        <div style={{ height:1,background:`linear-gradient(90deg,transparent,${T.border},transparent)`,marginBottom:"6rem" }} />

        <div style={{ textAlign:"center",marginBottom:"3.5rem" }}>
          <Chip color={T.teal}>AI-Powered Solutions</Chip>
          <h2 style={{
            fontFamily:T.sans, fontSize:"clamp(1.9rem,3.8vw,3rem)",
            fontWeight:800, color:T.textPrimary,
            margin:"1rem 0 .9rem", letterSpacing:"-.03em",
          }}>Three Modules. One Platform.</h2>
          <p style={{ color:T.textSecond,maxWidth:520,margin:"0 auto",lineHeight:1.8,fontFamily:T.sans,fontSize:".92rem" }}>
            Our proprietary AI and NLP-enabled platform addresses talent acquisition challenges through three specialized modules.
          </p>
        </div>

        {/* tab bar */}
        <div style={{
          display:"flex", justifyContent:"center", gap:".44rem",
          marginBottom:"3rem",
          background:"rgba(255,255,255,.025)", border:`1px solid ${T.border}`,
          borderRadius:13, padding:".38rem",
          maxWidth:420, margin:"0 auto 3rem",
        }}>
          {MODS.map((mod, i) => (
            <button key={mod.num} onClick={() => setActive(i)} style={{
              flex:1, padding:".64rem",
              background: active===i ? `${mod.color}1c` : "transparent",
              border: active===i ? `1px solid ${mod.color}50` : "1px solid transparent",
              borderRadius:9, cursor:"pointer",
              color: active===i ? mod.color : T.textMuted,
              fontFamily:T.sans, fontWeight:700, fontSize:".76rem",
              transition:"all .28s",
            }}>{mod.name}</button>
          ))}
        </div>

        {/* detail panel */}
        <div key={active} style={{
          display:"grid", gridTemplateColumns:"1fr 1fr", gap:"3rem",
          alignItems:"center", marginBottom:"3.5rem",
          animation:"ri8FadeUp .42s ease both",
        }}>
          <div>
            <div style={{ display:"flex",alignItems:"center",gap:"1rem",marginBottom:"1.3rem" }}>
              <div style={{
                width:68, height:68, borderRadius:17,
                background:m.bg, border:`1px solid ${m.bd}`,
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.9rem",
              }}>{m.icon}</div>
              <div>
                <div style={{ fontSize:".58rem",color:m.color,letterSpacing:".12em",textTransform:"uppercase",fontWeight:700,fontFamily:T.mono }}>
                  {m.num} / {m.tag}
                </div>
                <div style={{ fontFamily:T.sans,fontSize:"1.82rem",fontWeight:800,color:T.textPrimary,letterSpacing:"-.03em" }}>
                  {m.name}
                </div>
              </div>
            </div>
            <p style={{ color:T.textSecond,fontSize:".95rem",lineHeight:1.82,marginBottom:"2rem",fontFamily:T.sans }}>{m.desc}</p>
            <PrimaryBtn>Explore {m.name} →</PrimaryBtn>
          </div>

          <GCard glow={m.color} style={{ padding:"1.75rem" }}>
            <div style={{ fontSize:".58rem",color:m.color,fontFamily:T.mono,letterSpacing:".1em",textTransform:"uppercase",marginBottom:"1rem" }}>
              Core Capabilities
            </div>
            <div style={{ display:"flex",flexDirection:"column",gap:".62rem" }}>
              {m.features.map((f, j) => (
                <div key={j} style={{
                  display:"flex", gap:".7rem", alignItems:"center",
                  padding:".7rem .88rem",
                  background:"rgba(255,255,255,.025)", borderRadius:9,
                  border:`1px solid ${T.border}`,
                  animation:`ri8FadeUp .38s ease ${j*.07}s both`,
                }}>
                  <div style={{ width:20,height:20,borderRadius:5,background:m.bg,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                    <span style={{ color:m.color,fontSize:".58rem" }}>◆</span>
                  </div>
                  <span style={{ color:T.textPrimary,fontSize:".82rem",fontFamily:T.sans,fontWeight:500 }}>{f}</span>
                </div>
              ))}
            </div>
          </GCard>
        </div>

        {/* cards row */}
        <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"1.1rem" }}>
          {MODS.map((mod, i) => (
            <GCard key={mod.num} glow={mod.color} onClick={() => setActive(i)} style={{
              padding:"1.7rem",
              border: active===i ? `1px solid ${mod.color}55` : `1px solid ${T.border}`,
              opacity:iv?1:0, transform:iv?"translateY(0)":"translateY(28px)",
              transition:`all .55s cubic-bezier(.4,0,.2,1) ${i*.13}s`,
            }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"1rem" }}>
                <div style={{ width:48,height:48,borderRadius:13,background:mod.bg,border:`1px solid ${mod.bd}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.45rem" }}>{mod.icon}</div>
                <span style={{ fontFamily:T.mono,fontSize:"1.8rem",fontWeight:800,color:`${mod.color}1c`,lineHeight:1 }}>{mod.num}</span>
              </div>
              <div style={{ fontFamily:T.sans,fontSize:"1.12rem",fontWeight:700,color:mod.color,marginBottom:".22rem" }}>{mod.name}</div>
              <div style={{ fontSize:".6rem",color:T.textMuted,fontFamily:T.mono,letterSpacing:".07em",textTransform:"uppercase",marginBottom:".62rem" }}>{mod.tag}</div>
              <p style={{ color:T.textSecond,fontSize:".79rem",lineHeight:1.7,fontFamily:T.sans }}>{mod.desc.slice(0,90)}…</p>
              <div style={{ height:2,background:`linear-gradient(90deg,${mod.color}99,transparent)`,borderRadius:2,marginTop:"1.3rem" }} />
            </GCard>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   ENGAGEMENT MODELS
══════════════════════════════════════════════════════════════ */
function EngagementSection() {
  const [ref, iv] = useInView(.08);
  const models = [
    { title:"Full Time Employee",   icon:"👤", color:T.teal,    bg:T.tealBg,    bd:T.tealBd,    desc:"Permanent placement of pre-vetted clinical data professionals. AI-matched fitment scores and CDISC skill certification included.", tags:["Long-term","Full benefits","Direct hire","AI-matched"],           stat:"92%",  sl:"Retention Rate" },
    { title:"Contract Employee",    icon:"📋", color:T.amber,   bg:T.amberBg,   bd:T.amberBd,   desc:"Short to long-term contract roles for SDTM, ADaM, SAS, and CDM specialists. AI-matched within 72 hours from our global bench.",   tags:["Flexible duration","<72hr deploy","Global talent","On-demand"], stat:"72hr", sl:"Match Time"     },
    { title:"FSP Managed Services", icon:"🏗️", color:T.emerald, bg:T.emeraldBg, bd:T.emeraldBd, desc:"Full FSP model — Ri8FIT orchestrates entire global delivery teams across multiple regions through scalable, value-driven engagement.", tags:["Multi-region","Team build-out","Managed","Scalable"],          stat:"50+",  sl:"Active Teams"   },
  ];

  return (
    <section ref={ref} style={{ padding:"7rem 2rem",position:"relative",zIndex:1 }}>
      <div style={{ maxWidth:1260,margin:"0 auto" }}>
        <div style={{ textAlign:"center",marginBottom:"3.8rem" }}>
          <Chip color={T.emerald}>Engagement Models</Chip>
          <h2 style={{
            fontFamily:T.sans, fontSize:"clamp(1.9rem,3.8vw,2.9rem)",
            fontWeight:800, color:T.textPrimary,
            margin:"1rem 0 .9rem", letterSpacing:"-.03em",
          }}>Source Talent & Orchestrate<br />Global Delivery Teams</h2>
          <p style={{ color:T.textSecond,maxWidth:520,margin:"0 auto",lineHeight:1.8,fontFamily:T.sans,fontSize:".92rem" }}>
            Through scalable and value-driven engagement models across multiple regions.
          </p>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"1.4rem" }}>
          {models.map((m, i) => (
            <GCard key={i} glow={m.color} style={{
              padding:"2.1rem",
              opacity:iv?1:0, transform:iv?"translateY(0)":"translateY(28px)",
              transition:`all .55s cubic-bezier(.4,0,.2,1) ${i*.13}s`,
            }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"1.3rem" }}>
                <div style={{ width:54,height:54,borderRadius:15,background:m.bg,border:`1px solid ${m.bd}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.65rem" }}>{m.icon}</div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontFamily:T.sans,fontSize:"1.42rem",fontWeight:800,color:m.color }}>{m.stat}</div>
                  <div style={{ fontSize:".58rem",color:T.textMuted,fontFamily:T.mono,letterSpacing:".07em" }}>{m.sl}</div>
                </div>
              </div>
              <h3 style={{ fontFamily:T.sans,fontSize:"1.04rem",fontWeight:700,color:T.textPrimary,marginBottom:".68rem" }}>{m.title}</h3>
              <p style={{ color:T.textSecond,fontSize:".82rem",lineHeight:1.75,marginBottom:"1.2rem",fontFamily:T.sans }}>{m.desc}</p>
              <div style={{ display:"flex",flexWrap:"wrap",gap:".36rem" }}>
                {m.tags.map((t, j) => (
                  <span key={j} style={{
                    fontSize:".59rem", fontFamily:T.mono, letterSpacing:".06em",
                    background:m.bg, color:m.color, border:`1px solid ${m.bd}`,
                    padding:".16rem .54rem", borderRadius:20,
                  }}>{t}</span>
                ))}
              </div>
              <div style={{ height:2,background:`linear-gradient(90deg,${m.color}88,transparent)`,borderRadius:2,marginTop:"1.5rem" }} />
            </GCard>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   INVOTRX SECTION
══════════════════════════════════════════════════════════════ */
function InvotrxSection() {
  const [ref, iv] = useInView(.18);
  const items = [
    { icon:"💳", label:"Payments & Billing",     sub:"Invotrx Global Finance",  color:T.amber,   bg:T.amberBg,   bd:T.amberBd   },
    { icon:"📜", label:"Contracts & Compliance", sub:"Invotrx Legal",           color:T.tealL,   bg:T.tealBg,    bd:T.tealBd    },
    { icon:"🌍", label:"Multi-Region Delivery",  sub:"Invotrx Operations",      color:T.violetL, bg:T.violetBg,  bd:T.violetBd  },
    { icon:"🤝", label:"Enterprise Partnerships",sub:"Invotrx Business",        color:T.emeraldL,bg:T.emeraldBg, bd:T.emeraldBd },
  ];
  return (
    <section ref={ref} style={{ padding:"5rem 2rem",position:"relative",zIndex:1 }}>
      <div style={{ maxWidth:1260,margin:"0 auto" }}>
        <div style={{
          background:`linear-gradient(135deg,${T.tealBg},${T.amberBg})`,
          border:`1px solid ${T.tealBd}`,
          borderRadius:22, padding:"3.5rem",
          display:"grid", gridTemplateColumns:"1.2fr 1fr", gap:"3rem", alignItems:"center",
          opacity:iv?1:0, transform:iv?"translateY(0)":"translateY(28px)",
          transition:"all .75s cubic-bezier(.4,0,.2,1)",
          backdropFilter:"blur(18px)", WebkitBackdropFilter:"blur(18px)",
          position:"relative", overflow:"hidden",
        }}>
          <div style={{ position:"absolute",top:-90,right:-90,width:320,height:320,borderRadius:"50%",background:`radial-gradient(circle,${T.amberBg},transparent 70%)`,pointerEvents:"none" }} />
          <div>
            <Chip color={T.amber}>Global Infrastructure</Chip>
            <h3 style={{
              fontFamily:T.sans, fontSize:"clamp(1.55rem,2.8vw,2.2rem)",
              fontWeight:800, color:T.textPrimary,
              margin:"1rem 0", letterSpacing:"-.03em",
            }}>
              Powered by{" "}
              <span style={{
                background:`linear-gradient(135deg,${T.amber},${T.amberL})`,
                WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
              }}>Invotrx Global</span>
            </h3>
            <p style={{ color:T.textSecond,lineHeight:1.85,fontSize:".9rem",marginBottom:"1.1rem",fontFamily:T.sans }}>
              Ri8FIT is the AI-driven intelligence platform within the{" "}
              <strong style={{ color:T.amber }}>Invotrx</strong>{" "}
              global ecosystem. When payments, contracts, compliance, cross-border delivery, or FSP managed services are involved — Invotrx Global handles it all.
            </p>
            <p style={{ color:T.textMuted,lineHeight:1.8,fontSize:".84rem",fontFamily:T.sans }}>
              Ri8FIT is your smart front-door. Invotrx is the global backbone.
            </p>
          </div>
          <div style={{ display:"flex",flexDirection:"column",gap:".8rem" }}>
            {items.map((item, i) => (
              <div key={i} style={{
                display:"flex", gap:".82rem", alignItems:"center",
                background:item.bg, border:`1px solid ${item.bd}`,
                borderRadius:11, padding:".7rem .95rem",
                transition:"background .22s", cursor:"default",
              }}
                onMouseEnter={e => e.currentTarget.style.background = `${item.color}16`}
                onMouseLeave={e => e.currentTarget.style.background = item.bg}
              >
                <span style={{ fontSize:"1.1rem" }}>{item.icon}</span>
                <div>
                  <div style={{ color:T.textPrimary,fontSize:".8rem",fontWeight:600,fontFamily:T.sans }}>{item.label}</div>
                  <div style={{ color:item.color,fontSize:".59rem",fontFamily:T.mono,letterSpacing:".07em" }}>{item.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   PROCESS FLOW
══════════════════════════════════════════════════════════════ */
function ProcessSection() {
  const [ref, iv] = useInView(.12);
  const steps = [
    { n:"01", title:"Submit Requirement",  desc:"SkillREQ parses your JD using NLP to extract and refine exact competency needs.",                                     icon:"📝", color:T.teal    },
    { n:"02", title:"AI Matches Profiles", desc:"SkillIntel scans our verified network and ranks candidates by multi-dimensional skill alignment.",                     icon:"🤖", color:T.amber   },
    { n:"03", title:"Evaluate & Shortlist",desc:"SkillEval runs domain-specific assessments and delivers gap analysis reports instantly.",                              icon:"🔬", color:T.violetL },
    { n:"04", title:"Hire & Onboard",      desc:"Invotrx handles contracts, compliance, billing, and global delivery orchestration end-to-end.",                       icon:"✅", color:T.emerald },
  ];
  return (
    <section ref={ref} style={{ padding:"6rem 2rem",position:"relative",zIndex:1 }}>
      <div style={{ maxWidth:1100,margin:"0 auto" }}>
        <div style={{ textAlign:"center",marginBottom:"4rem" }}>
          <Chip color={T.violetL}>Process</Chip>
          <h2 style={{ fontFamily:T.sans,fontSize:"clamp(1.9rem,3.8vw,2.9rem)",fontWeight:800,color:T.textPrimary,margin:"1rem 0",letterSpacing:"-.03em" }}>
            How Ri8FIT Works
          </h2>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"1.1rem",position:"relative" }}>
          <div style={{ position:"absolute",top:43,left:"12%",right:"12%",height:1,background:`linear-gradient(90deg,${T.teal}44,${T.amber}44,${T.violetL}44,${T.emerald}44)`,zIndex:0 }} />
          {steps.map((s, i) => (
            <div key={i} style={{
              textAlign:"center", position:"relative", zIndex:1,
              opacity:iv?1:0, transform:iv?"translateY(0)":"translateY(22px)",
              transition:`all .55s cubic-bezier(.4,0,.2,1) ${i*.12}s`,
            }}>
              <div style={{
                width:86, height:86, borderRadius:"50%",
                margin:"0 auto 1.3rem",
                background:T.bg2, border:`2px solid ${s.color}55`,
                display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column",
                boxShadow:`0 0 28px ${s.color}1e`,
              }}>
                <div style={{ fontSize:"1.5rem" }}>{s.icon}</div>
                <div style={{ fontSize:".52rem",fontFamily:T.mono,color:s.color,letterSpacing:".1em" }}>{s.n}</div>
              </div>
              <h3 style={{ fontWeight:700,color:T.textPrimary,fontSize:".88rem",marginBottom:".52rem",fontFamily:T.sans }}>{s.title}</h3>
              <p style={{ color:T.textSecond,fontSize:".74rem",lineHeight:1.7,fontFamily:T.sans }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   THERAPEUTIC CLOUD
══════════════════════════════════════════════════════════════ */
function TherapeticCloud() {
  const areas = ["Oncology","Rare Disease","Cardiovascular","Neurology","Immunology","Infectious Disease","Respiratory","Endocrinology","Hematology","Gastrointestinal","Women's Health","Medical Devices","Vaccine","Cell & Gene Therapy","Ophthalmology","HEOR / RWE"];
  const cols  = [T.teal, T.amber, T.violetL, T.emerald, T.rose, T.tealL];
  const bgs   = [T.tealBg, T.amberBg, T.violetBg, T.emeraldBg, T.roseBg, T.tealBg];
  const bds   = [T.tealBd, T.amberBd, T.violetBd, T.emeraldBd, T.emeraldBd, T.tealBd];
  const [act, setAct] = useState(null);
  return (
    <section style={{ padding:"5rem 2rem 7rem",position:"relative",zIndex:1 }}>
      <div style={{ maxWidth:1100,margin:"0 auto",textAlign:"center" }}>
        <Chip color={T.tealL}>AI Coverage</Chip>
        <h2 style={{ fontFamily:T.sans,fontSize:"clamp(1.8rem,3.5vw,2.7rem)",fontWeight:800,color:T.textPrimary,margin:"1rem 0 .8rem",letterSpacing:"-.03em" }}>
          NLP-Trained Across All Therapeutic Areas
        </h2>
        <p style={{ color:T.textSecond,fontSize:".88rem",marginBottom:"2.4rem",lineHeight:1.7,fontFamily:T.sans }}>
          Hover to explore — Ri8FIT covers every stage of drug and device development.
        </p>
        <div style={{ display:"flex",flexWrap:"wrap",gap:".6rem",justifyContent:"center" }}>
          {areas.map((ta, i) => {
            const c = cols[i%cols.length];
            const bg = bgs[i%bgs.length];
            const bd = bds[i%bds.length];
            const on = act===i;
            return (
              <span key={i}
                onMouseEnter={() => setAct(i)}
                onMouseLeave={() => setAct(null)}
                style={{
                  background: on ? bg : "rgba(255,255,255,.03)",
                  color: on ? c : T.textSecond,
                  border: `1px solid ${on ? bd : T.border}`,
                  padding:".44rem 1rem", borderRadius:22,
                  fontSize:".77rem", fontFamily:T.sans, fontWeight:500,
                  cursor:"default",
                  transition:"all .2s cubic-bezier(.4,0,.2,1)",
                  transform: on ? "translateY(-3px) scale(1.04)" : "none",
                  boxShadow: on ? `0 6px 18px ${c}20` : "none",
                  whiteSpace:"nowrap",
                }}
              >{ta}</span>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   CTA
══════════════════════════════════════════════════════════════ */
function CTASection() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  return (
    <section style={{ padding:"6rem 2rem 8rem",position:"relative",zIndex:1 }}>
      <div style={{ maxWidth:800,margin:"0 auto",textAlign:"center" }}>
        <div style={{
          background:`linear-gradient(135deg,${T.tealBg},${T.amberBg})`,
          border:`1px solid ${T.tealBd}`,
          borderRadius:26, padding:"4.5rem 3rem",
          backdropFilter:"blur(20px)", WebkitBackdropFilter:"blur(20px)",
          position:"relative", overflow:"hidden",
        }}>
          <div style={{ position:"absolute",top:-110,left:"50%",transform:"translateX(-50%)",width:480,height:280,borderRadius:"50%",background:`radial-gradient(circle,${T.tealGlow},transparent 65%)`,pointerEvents:"none" }} />
          <Chip style={{ marginBottom:"1.2rem" }}>Get Started</Chip>
          <h2 style={{
            fontFamily:T.sans, fontSize:"clamp(1.9rem,3.8vw,2.9rem)",
            fontWeight:800, color:T.textPrimary, margin:"1rem 0", letterSpacing:"-.03em",
          }}>
            Ready for AI-Driven<br />
            <span style={{ background:`linear-gradient(135deg,${T.tealL},${T.amberL})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent" }}>
              Clinical Talent?
            </span>
          </h2>
          <p style={{ color:T.textSecond,fontSize:".92rem",lineHeight:1.82,marginBottom:"2.3rem",fontFamily:T.sans }}>
            Let SkillIntel, SkillREQ, and SkillEval solve your toughest clinical staffing challenges.
          </p>
          {!done ? (
            <div style={{ display:"flex",gap:".75rem",justifyContent:"center",flexWrap:"wrap" }}>
              <input
                value={email} onChange={e => setEmail(e.target.value)}
                placeholder="your@company.com"
                style={{
                  padding:".74rem 1.15rem", borderRadius:9,
                  border:`1px solid ${T.border}`,
                  background:"rgba(255,255,255,.05)", color:T.textPrimary,
                  fontSize:".87rem", fontFamily:T.sans, outline:"none", width:248,
                  backdropFilter:"blur(10px)",
                }}
                onFocus={e => e.target.style.borderColor = T.teal}
                onBlur={e => e.target.style.borderColor = T.border}
              />
              <PrimaryBtn onClick={() => email && setDone(true)}>Request Demo →</PrimaryBtn>
              <OutlineBtn>Talk to Sales</OutlineBtn>
            </div>
          ) : (
            <div style={{
              padding:"1.1rem 2rem",
              background:T.emeraldBg, border:`1px solid ${T.emeraldBd}`,
              borderRadius:11, color:T.emeraldL,
              fontFamily:T.mono, fontSize:".82rem", display:"inline-block",
            }}>✓ We'll be in touch within 24 hours!</div>
          )}
          <div style={{ display:"flex",gap:"1.8rem",justifyContent:"center",marginTop:"2rem",flexWrap:"wrap" }}>
            {["No commitment required","Free platform demo","Invotrx-backed"].map(t => (
              <div key={t} style={{ display:"flex",alignItems:"center",gap:".38rem" }}>
                <span style={{ color:T.emerald,fontSize:".68rem" }}>✓</span>
                <span style={{ color:T.textMuted,fontSize:".68rem",fontFamily:T.mono }}>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   FOOTER
══════════════════════════════════════════════════════════════ */
function Footer({ go }) {
  return (
    <footer style={{ background:T.bg0,borderTop:`1px solid ${T.border}`,padding:"3.5rem 2rem 2rem",position:"relative",zIndex:1 }}>
      <div style={{ maxWidth:1260,margin:"0 auto" }}>
        <div style={{ display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr",gap:"2.4rem",marginBottom:"3rem" }}>
          <div>
            <div style={{ display:"flex",alignItems:"center",gap:".75rem",marginBottom:"1.1rem",cursor:"pointer" }} onClick={() => go("home")}>
              <div style={{ width:36,height:36,borderRadius:10,background:`linear-gradient(135deg,${T.teal},${T.amber})`,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 0 18px ${T.tealGlow}` }}>
                <span style={{ color:T.textInvert,fontWeight:900,fontSize:".88rem",fontFamily:T.sans }}>R8</span>
              </div>
              <div>
                <div style={{ fontFamily:T.sans,fontSize:"1.1rem",fontWeight:800,color:T.textPrimary,letterSpacing:"-.03em" }}>
                  Ri8<span style={{ background:`linear-gradient(135deg,${T.tealL},${T.amberL})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent" }}>FIT</span>
                </div>
                <div style={{ fontSize:".5rem",color:T.textMuted,letterSpacing:".14em",textTransform:"uppercase",fontFamily:T.mono }}>by Invotrx Global</div>
              </div>
            </div>
            <p style={{ fontSize:".79rem",lineHeight:1.75,color:T.textMuted,maxWidth:220,fontFamily:T.sans }}>
              AI & NLP-driven clinical talent intelligence. Pre-vetted experts. Global delivery.
            </p>
          </div>
          {[
            { head:"Platform", links:["SkillIntel","SkillREQ","SkillEval","API Access","Integrations"] },
            { head:"Company",  links:["About Ri8FIT","Invotrx Global","Blog","Careers","Contact"]       },
            { head:"Legal",    links:["Privacy Policy","Terms","GDPR","Data Security","Cookies"]        },
          ].map(({ head, links }) => (
            <div key={head}>
              <div style={{ fontSize:".6rem",fontWeight:700,letterSpacing:".14em",textTransform:"uppercase",color:T.teal,marginBottom:"1rem",fontFamily:T.mono }}>{head}</div>
              <div style={{ display:"flex",flexDirection:"column",gap:".58rem" }}>
                {links.map(l => (
                  <span key={l} style={{ color:T.textMuted,fontSize:".8rem",cursor:"pointer",fontFamily:T.sans,transition:"color .18s" }}
                    onMouseEnter={e => e.currentTarget.style.color = T.textPrimary}
                    onMouseLeave={e => e.currentTarget.style.color = T.textMuted}
                  >{l}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div style={{ borderTop:`1px solid ${T.border}`,paddingTop:"1.3rem",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"1rem" }}>
          <span style={{ fontSize:".72rem",color:T.textMuted,fontFamily:T.mono }}>
            © 2025 Ri8FIT · An Invotrx Global Initiative. All Rights Reserved.
          </span>
          <div style={{ display:"flex",gap:".45rem",alignItems:"center" }}>
            <div style={{ width:6,height:6,borderRadius:"50%",background:T.emerald,boxShadow:`0 0 7px ${T.emerald}`,animation:"ri8Pulse 2s ease-in-out infinite" }} />
            <span style={{ fontSize:".67rem",color:T.textMuted,fontFamily:T.mono }}>All systems operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ══════════════════════════════════════════════════════════════
   ROOT APP
══════════════════════════════════════════════════════════════ */
export default function App() {
  const [page, setPage] = useState("home");
  const go = p => { setPage(p); window.scrollTo({ top:0, behavior:"smooth" }); };

  return (
    <div style={{ background:T.bg0,minHeight:"100vh",color:T.textPrimary,overflowX:"hidden",position:"relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap');

        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
        html, body, #root { width:100%; background:${T.bg0}; }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-thumb { background:${T.teal}55; border-radius:10px; }
        ::selection { background:${T.tealGlow}; color:${T.textPrimary}; }

        @keyframes scBl1 { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(44px,-52px) scale(1.06)} 66%{transform:translate(-27px,29px) scale(.96)} }
        @keyframes scBl2 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(-50px,-40px) scale(1.09)} }
        @keyframes scBl3 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(33px,42px)} }
        @keyframes scBl4 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(-18px,26px) scale(1.04)} }

        @keyframes ri8Grad   { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        @keyframes ri8FadeUp { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
        @keyframes ri8Pulse  { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.3;transform:scale(.78)} }
        @keyframes ri8Blink  { 0%,100%{opacity:1} 50%{opacity:0} }
      `}</style>

      <AuroraCanvas />
      <ParticleField />
      <SceneBG />
      <Nav page={page} go={go} />

      {page==="home"     && <><Hero go={go}/><WhySection/><ModulesSection/><EngagementSection/><InvotrxSection/><ProcessSection/><TherapeticCloud/><CTASection/></>}
      {page==="Solutions"&& <div style={{paddingTop:"8rem"}}><ModulesSection/><EngagementSection/></div>}
      {page==="Platform" && <div style={{paddingTop:"8rem"}}><WhySection/><ModulesSection/></div>}
      {page==="About"    && <div style={{paddingTop:"8rem"}}><InvotrxSection/><TherapeticCloud/></div>}
      {page==="Pricing"  && (
        <div style={{paddingTop:"14rem",textAlign:"center",position:"relative",zIndex:1}}>
          <Chip color={T.tealL}>Pricing</Chip>
          <h2 style={{fontFamily:T.sans,fontSize:"2.4rem",color:T.textPrimary,margin:"1.4rem 0 .9rem",fontWeight:800}}>Coming Soon</h2>
          <p style={{color:T.textSecond,fontFamily:T.sans}}>Contact Invotrx Global for enterprise pricing.</p>
        </div>
      )}

      <Footer go={go} />
    </div>
  );
}