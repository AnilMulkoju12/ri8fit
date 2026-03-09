import { useState, useEffect, useRef, useCallback } from "react";


const T = {
  bg0: "#f8fafc",
  bg1: "#ffffff",
  bg2: "#ecfeff",

  teal: "#0d9488",
  tealL: "#14b8a6",

  gold: "#22c55e",
  goldL: "#4ade80",

  white: "#0f172a",
  dim: "#475569",
  muted: "#64748b",

  border: "rgba(0,0,0,0.07)",
};

/* ═══════════════════════════════════════════════════════
   AURORA CANVAS  — sweeping gradient waves at the top
═══════════════════════════════════════════════════════ */
function AuroraCanvas() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current;
    const ctx = c.getContext("2d");
    let W, H, t = 0, raf;
    const resize = () => { W = c.width = window.innerWidth; H = c.height = Math.min(window.innerHeight, 700); };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const waves = [
        { amp: 0.38, freq: 0.0006, phase: 0,    color: [20,184,166],  alpha: 0.12 },
        { amp: 0.28, freq: 0.0009, phase: 1.2,  color: [240,180,41],  alpha: 0.08 },
        { amp: 0.22, freq: 0.0005, phase: 2.4,  color: [56,189,248],  alpha: 0.07 },
        { amp: 0.18, freq: 0.0011, phase: 0.7,  color: [167,139,250], alpha: 0.06 },
      ];
      waves.forEach(({ amp, freq, phase, color: [r, g, b], alpha }) => {
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 4) {
          const y = H * 0.5 + Math.sin(x * freq + t + phase) * H * amp + Math.cos(x * freq * 0.4 + t * 0.7 + phase) * H * 0.08;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
        const g2 = ctx.createLinearGradient(0, 0, 0, H);
        g2.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
        g2.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = g2;
        ctx.fill();
      });
      t += 0.004;
      raf = requestAnimationFrame(draw);
    };
    resize(); draw();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} style={{ position:"fixed", top:0, left:0, width:"100%", zIndex:0, pointerEvents:"none", opacity:0.9 }} />;
}

/* ═══════════════════════════════════════════════════════
   PARTICLE FIELD  — interactive neural net
═══════════════════════════════════════════════════════ */
function ParticleField() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current;
    const ctx = c.getContext("2d");
    let W, H, pts, mouse = { x:-999, y:-999 }, raf;
    const resize = () => { W = c.width = window.innerWidth; H = c.height = window.innerHeight; };
    const mk = () => ({ x: Math.random()*W, y: Math.random()*H, vx:(Math.random()-.5)*.35, vy:(Math.random()-.5)*.35, r:Math.random()*1.4+.4, hue: Math.random()>.5?174:38, life:Math.random()*Math.PI*2, spd:.005+Math.random()*.009 });
    const init = () => { pts = Array.from({length:70},mk); };
    const draw = () => {
      ctx.clearRect(0,0,W,H);
      pts.forEach((p,i) => {
        p.life += p.spd;
        const a = 0.2+0.3*Math.sin(p.life);
        const dx=p.x-mouse.x, dy=p.y-mouse.y, d=Math.hypot(dx,dy);
        if(d<110){ p.vx+=(dx/d)*.06; p.vy+=(dy/d)*.06; }
        p.vx*=.996; p.vy*=.996; p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>W) p.vx*=-1;
        if(p.y<0||p.y>H) p.vy*=-1;
        const gr=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*5);
        gr.addColorStop(0,`hsla(${p.hue},75%,60%,${a})`);
        gr.addColorStop(1,`hsla(${p.hue},75%,60%,0)`);
        ctx.beginPath(); ctx.fillStyle=gr; ctx.arc(p.x,p.y,p.r*5,0,Math.PI*2); ctx.fill();
        for(let j=i+1;j<pts.length;j++){
          const q=pts[j], cd=Math.hypot(p.x-q.x,p.y-q.y);
          if(cd<120){
            ctx.beginPath();
            ctx.strokeStyle=`hsla(${p.hue},65%,55%,${.1*(1-cd/120)})`;
            ctx.lineWidth=.6; ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke();
          }
        }
      });
      raf=requestAnimationFrame(draw);
    };
    const mv=e=>{mouse.x=e.clientX;mouse.y=e.clientY;};
    const ml=()=>{mouse.x=-999;mouse.y=-999;};
    resize(); init(); draw();
    window.addEventListener("resize",()=>{resize();init();});
    window.addEventListener("mousemove",mv);
    window.addEventListener("mouseleave",ml);
    return()=>{ cancelAnimationFrame(raf); window.removeEventListener("mousemove",mv); window.removeEventListener("mouseleave",ml); };
  },[]);
  return <canvas ref={ref} style={{position:"fixed",inset:0,zIndex:0,pointerEvents:"none",opacity:.55}} />;
}

/* ═══════════════════════════════════════════════════════
   MORPHING BLOBS  — slow-drifting background shapes
═══════════════════════════════════════════════════════ */
function Blobs() {
  return (
    <div style={{position:"fixed",inset:0,zIndex:0,pointerEvents:"none",overflow:"hidden"}}>
      {[
        {w:"60vw",h:"60vw",top:"-18%",left:"-12%",bg:`radial-gradient(circle,rgba(20,184,166,.09),transparent 68%)`,anim:"blob1 24s ease-in-out infinite"},
        {w:"50vw",h:"50vw",bottom:"-14%",right:"-10%",bg:`radial-gradient(circle,rgba(240,180,41,.07),transparent 68%)`,anim:"blob2 30s ease-in-out infinite"},
        {w:"36vw",h:"36vw",top:"38%",left:"52%",bg:`radial-gradient(circle,rgba(56,189,248,.06),transparent 68%)`,anim:"blob3 19s ease-in-out infinite"},
        {w:"28vw",h:"28vw",top:"15%",right:"18%",bg:`radial-gradient(circle,rgba(167,139,250,.05),transparent 68%)`,anim:"blob4 22s ease-in-out infinite"},
      ].map((b,i)=>(
        <div key={i} style={{position:"absolute",width:b.w,height:b.h,top:b.top,bottom:b.bottom,left:b.left,right:b.right,borderRadius:"50%",background:b.bg,animation:b.anim}} />
      ))}
      {/* Subtle grid */}
      <div style={{position:"absolute",inset:0,backgroundImage:`linear-gradient(rgba(255,255,255,.015) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.015) 1px,transparent 1px)`,backgroundSize:"72px 72px"}} />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   HOOKS
═══════════════════════════════════════════════════════ */
function useInView(thresh=.14){
  const ref=useRef(); const [v,setV]=useState(false);
  useEffect(()=>{ const o=new IntersectionObserver(([e])=>{if(e.isIntersecting)setV(true);},{threshold:thresh}); if(ref.current)o.observe(ref.current); return()=>o.disconnect(); },[]);
  return [ref,v];
}
function useCounter(target,dur=1800,go=false){
  const [v,setV]=useState(0);
  useEffect(()=>{
    if(!go)return; let t0=null;
    const step=ts=>{if(!t0)t0=ts;const p=Math.min((ts-t0)/dur,1);setV(Math.floor((1-Math.pow(1-p,3))*target));if(p<1)requestAnimationFrame(step);};
    requestAnimationFrame(step);
  },[go,target,dur]);
  return v;
}
function useTypewriter(words,spd=75,pause=2200){
  const [disp,setDisp]=useState(""); const [wi,setWi]=useState(0); const [ci,setCi]=useState(0); const [del,setDel]=useState(false);
  useEffect(()=>{
    const w=words[wi];
    const t=setTimeout(()=>{
      if(!del){setDisp(w.slice(0,ci+1));if(ci+1===w.length)setTimeout(()=>setDel(true),pause);else setCi(c=>c+1);}
      else{setDisp(w.slice(0,ci-1));if(ci-1===0){setDel(false);setWi(w=>(w+1)%words.length);setCi(0);}else setCi(c=>c-1);}
    },del?spd/2:spd);
    return()=>clearTimeout(t);
  },[ci,del,wi,words,spd,pause]);
  return disp;
}

/* ═══════════════════════════════════════════════════════
   UI PRIMITIVES
═══════════════════════════════════════════════════════ */
const Chip = ({children,color=T.teal,style:s={}})=>(
  <span style={{display:"inline-flex",alignItems:"center",gap:".4rem",background:`${color}16`,color,border:`1px solid ${color}44`,fontSize:".65rem",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",padding:".28rem .85rem",borderRadius:20,fontFamily:T.mono,...s}}>
    <span style={{width:5,height:5,borderRadius:"50%",background:color,boxShadow:`0 0 6px ${color}`,display:"inline-block",animation:"pulse1 2s ease-in-out infinite"}} />
    {children}
  </span>
);

function GCard({children,style:s={},glow=T.teal,onClick}){
  const [h,setH]=useState(false);
  return (
    <div onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)} onClick={onClick}
      style={{background:h?"rgba(255,255,255,0.06)":T.glass,border:`1px solid ${h?glow+"55":T.border}`,borderRadius:18,backdropFilter:"blur(20px)",transition:"all .32s cubic-bezier(.4,0,.2,1)",transform:h?"translateY(-6px) scale(1.015)":"none",boxShadow:h?`0 20px 50px ${glow}1e,0 0 0 1px ${glow}18`:"none",position:"relative",overflow:"hidden",...s}}>
      {h&&<div style={{position:"absolute",inset:0,background:`radial-gradient(ellipse at 50% -10%,${glow}0e,transparent 65%)`,pointerEvents:"none"}} />}
      {children}
    </div>
  );
}

function Btn({children,onClick,outline=false,color=T.teal,style:s={}}){
  const [h,setH]=useState(false);
  const bg = outline?"transparent":h?`linear-gradient(135deg,${T.tealL},${T.gold})`:`linear-gradient(135deg,${T.teal},${color==="gold"?T.gold:T.sky})`;
  return (
    <button onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)} onClick={onClick}
      style={{background:bg,color:outline?(h?T.tealL:T.teal):"#0d1117",border:outline?`1.5px solid ${h?T.tealL:T.teal}`:"none",padding:".72rem 1.85rem",borderRadius:9,cursor:"pointer",fontFamily:T.sans,fontWeight:700,fontSize:".87rem",transition:"all .24s",transform:h?"translateY(-2px)":"none",boxShadow:h&&!outline?`0 8px 28px ${T.tealG}`:"none",display:"inline-flex",alignItems:"center",gap:".45rem",letterSpacing:".02em",...s}}>
      {children}
    </button>
  );
}

/* ═══════════════════════════════════════════════════════
   NAVIGATION
═══════════════════════════════════════════════════════ */
function Nav({page,go}){
  const [sc,setSc]=useState(false);
  useEffect(()=>{const fn=()=>setSc(window.scrollY>35);window.addEventListener("scroll",fn);return()=>window.removeEventListener("scroll",fn);},[]);
  return (
    <nav style={{position:"fixed",top:0,left:0,right:0,zIndex:500,background:sc?"rgba(13,17,23,.94)":"transparent",backdropFilter:sc?"blur(22px)":"none",borderBottom:sc?`1px solid ${T.border}`:"1px solid transparent",transition:"all .4s"}}>
      <div style={{maxWidth:1260,margin:"0 auto",padding:"0 2rem",height:70,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        {/* Logo */}
        <div style={{display:"flex",alignItems:"center",gap:".8rem",cursor:"pointer"}} onClick={()=>go("home")}>
          <div style={{width:40,height:40,borderRadius:11,background:`linear-gradient(135deg,${T.teal},${T.gold})`,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 0 22px ${T.tealG}`,position:"relative"}}>
            <span style={{color:"#0d1117",fontWeight:900,fontSize:".95rem",fontFamily:T.sans,letterSpacing:"-.04em"}}>R8</span>
            <div style={{position:"absolute",inset:-1,borderRadius:12,border:"1px solid rgba(255,255,255,.2)"}} />
          </div>
          <div>
            <div style={{fontFamily:T.sans,fontSize:"1.3rem",fontWeight:800,color:T.white,lineHeight:1,letterSpacing:"-.03em"}}>
              Ri8<span style={{background:`linear-gradient(135deg,${T.tealL},${T.goldL})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>FIT</span>
            </div>
            <div style={{fontSize:".52rem",color:T.muted,letterSpacing:".14em",textTransform:"uppercase",fontFamily:T.mono}}>by Invotrx Global</div>
          </div>
        </div>

        {/* Links */}
        <div style={{display:"flex",gap:"2.2rem"}}>
          {["Platform","Solutions","Pricing","About"].map(l=>(
            <span key={l} style={{color:page===l?T.tealL:T.dim,fontSize:".85rem",fontWeight:600,cursor:"pointer",fontFamily:T.sans,transition:"color .2s"}}
              onMouseEnter={e=>e.currentTarget.style.color=T.tealL}
              onMouseLeave={e=>e.currentTarget.style.color=page===l?T.tealL:T.dim}
              onClick={()=>go(l)}>{l}</span>
          ))}
        </div>

        <div style={{display:"flex",gap:".75rem",alignItems:"center"}}>
          <span style={{color:T.dim,fontSize:".82rem",cursor:"pointer",fontFamily:T.sans}} onMouseEnter={e=>e.currentTarget.style.color=T.white} onMouseLeave={e=>e.currentTarget.style.color=T.dim}>Sign In</span>
          <Btn style={{padding:".5rem 1.3rem",fontSize:".8rem"}}>Get Demo →</Btn>
        </div>
      </div>
    </nav>
  );
}

/* ═══════════════════════════════════════════════════════
   DYNAMIC SKILL RADAR (SVG canvas chart)
═══════════════════════════════════════════════════════ */
function SkillRadar({scores,color}){
  const skills=["SDTM","ADaM","SAS","CDISC","CDM","NLP"];
  const N=skills.length;
  const cx=120,cy=120,R=85;
  const poly=(vals,scale=1)=>{
    return vals.map((_,i)=>{
      const angle=Math.PI*2/N*i-Math.PI/2;
      const r=R*vals[i]/100*scale;
      return [cx+r*Math.cos(angle),cy+r*Math.sin(angle)];
    });
  };
  const pts = poly(scores);
  const d = pts.map((p,i)=>`${i===0?"M":"L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ")+"Z";
  const webs=[.2,.4,.6,.8,1].map(s=>poly(Array(N).fill(100),s));
  return (
    <svg width={240} height={240} viewBox="0 0 240 240">
      {/* Webs */}
      {webs.map((w,i)=><polygon key={i} points={w.map(p=>p.join(",")).join(" ")} fill="none" stroke={`rgba(20,184,166,${.08+i*.04})`} strokeWidth=".7" />)}
      {/* Spokes */}
      {skills.map((_,i)=>{const a=Math.PI*2/N*i-Math.PI/2;return <line key={i} x1={cx} y1={cy} x2={cx+R*Math.cos(a)} y2={cy+R*Math.sin(a)} stroke="rgba(20,184,166,.12)" strokeWidth=".7" />;} )}
      {/* Data */}
      <path d={d} fill={`${color}28`} stroke={color} strokeWidth="1.5" strokeLinejoin="round" style={{transition:"all .7s cubic-bezier(.4,0,.2,1)"}} />
      {pts.map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r="3" fill={color} />)}
      {/* Labels */}
      {skills.map((s,i)=>{const a=Math.PI*2/N*i-Math.PI/2;const x=cx+(R+16)*Math.cos(a);const y=cy+(R+16)*Math.sin(a);return <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="central" fill={T.dim} fontSize="9" fontFamily={T.mono}>{s}</text>;})}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════
   AI ENGINE CARD  (hero right panel)
═══════════════════════════════════════════════════════ */
function AIEngineCard(){
  const mods=["SkillIntel","SkillREQ","SkillEval"];
  const colors=[T.teal,T.gold,T.teal];
  const radars=[
    [92,87,78,91,65,55],
    [76,94,55,72,88,60],
    [88,71,95,67,82,79],
  ];
  const [active,setActive]=useState(0);
  const [tick,setTick]=useState(0);

  // Auto-cycle
  useEffect(()=>{const t=setInterval(()=>{setActive(a=>(a+1)%3);setTick(t=>t+1);},2800);return()=>clearInterval(t);},[]);

  // Live feed
  const feed=["✓ SDTM Programmer matched — Mumbai","⚡ 3 CDM profiles evaluated","✓ ADaM Specialist placed — London","⚡ SkillEval report generated","✓ Biostatistician shortlisted — Remote","✓ Clinical PM matched — Hyderabad"];
  const [fi,setFi]=useState(0);
  const [ff,setFf]=useState(true);
  useEffect(()=>{const t=setInterval(()=>{setFf(false);setTimeout(()=>{setFi(i=>(i+1)%feed.length);setFf(true);},280);},2600);return()=>clearInterval(t);},[]);

  return (
    <GCard glow={T.teal} style={{padding:"1.6rem",position:"relative"}}>
      {/* Header */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"1.2rem"}}>
        <div>
          <div style={{fontFamily:T.sans,fontWeight:800,color:T.white,fontSize:".92rem",letterSpacing:"-.01em"}}>Ri8FIT AI Engine</div>
          <div style={{fontSize:".6rem",color:T.dim,fontFamily:T.mono}}>NLP · Matching · Evaluation</div>
        </div>
        <div style={{display:"flex",gap:".32rem"}}>
          {[T.rose,T.gold,T.emerald].map((c,i)=><div key={i} style={{width:8,height:8,borderRadius:"50%",background:c,boxShadow:`0 0 7px ${c}`}} />)}
        </div>
      </div>

      {/* Module tabs */}
      <div style={{display:"flex",gap:".4rem",marginBottom:"1.2rem"}}>
        {mods.map((m,i)=>(
          <div key={m} onClick={()=>setActive(i)} style={{flex:1,textAlign:"center",padding:".45rem .2rem",borderRadius:8,cursor:"pointer",background:active===i?`${colors[i]}18`:"transparent",border:`1px solid ${active===i?colors[i]+"55":T.border}`,transition:"all .28s",fontSize:".65rem",fontWeight:700,fontFamily:T.mono,color:active===i?colors[i]:T.muted}}>{m}</div>
        ))}
      </div>

      {/* Radar + bars side by side */}
      <div style={{display:"flex",gap:"1rem",alignItems:"center",borderRadius:12,padding:"1rem",marginBottom:".85rem"}}>
        <div style={{flexShrink:0}}>
          <SkillRadar key={active} scores={radars[active]} color={colors[active]} />
        </div>
        <div style={{flex:1,display:"flex",flexDirection:"column",gap:".38rem"}}>
          {["SDTM","ADaM","SAS","CDM","CDISC","NLP"].map((s,i)=>(
            <div key={s}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:".14rem"}}>
                <span style={{fontSize:".6rem",color:T.dim,fontFamily:T.mono}}>{s}</span>
                <span style={{fontSize:".6rem",color:colors[active],fontFamily:T.mono}}>{radars[active][i]}%</span>
              </div>
              <div style={{height:3,borderRadius:4,overflow:"hidden"}}>
                <div style={{height:"100%",borderRadius:4,background:`linear-gradient(90deg,${colors[active]},${colors[active]}88)`,width:`${radars[active][i]}%`,transition:"width .7s cubic-bezier(.4,0,.2,1)",boxShadow:`0 0 7px ${colors[active]}66`}} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live feed */}
      <div style={{display:"flex",alignItems:"center",gap:".55rem",padding:".55rem .8rem",background:"rgba(0,0,0,.28)",borderRadius:8}}>
        <div style={{width:6,height:6,borderRadius:"50%",background:T.emerald,boxShadow:`0 0 8px ${T.emerald}`,flexShrink:0,animation:"pulse1 1.5s ease-in-out infinite"}} />
        <span style={{fontSize:".65rem",fontFamily:T.mono,color:T.emerald,opacity:ff?1:0,transition:"opacity .28s",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{feed[fi]}</span>
      </div>
    </GCard>
  );
}

/* ═══════════════════════════════════════════════════════
   ANIMATED COUNTER STRIP
═══════════════════════════════════════════════════════ */
function StatStrip(){
  const [ref,iv]=useInView(.25);
  const [go,setGo]=useState(false);
  useEffect(()=>{if(iv)setGo(true);},[iv]);
  const v1=useCounter(5000,2000,go);
  const v2=useCounter(72,1600,go);
  const v3=useCounter(300,2200,go);
  const stats=[
    {val:`${v1}+`,label:"Verified Experts",color:T.teal},
    {val:`${v2}hr`,label:"Avg AI Match",color:T.gold},
    {val:`${v3}+`,label:"Companies Served",color:T.gold},
    {val:"3",label:"AI Modules",color:T.goldL},
  ];
  return (
    <div ref={ref} style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",background:T.glass,border:`1px solid ${T.border}`,borderRadius:18,backdropFilter:"blur(18px)",marginTop:"5rem",overflow:"hidden"}}>
      {stats.map((s,i)=>(
        <div key={i} style={{textAlign:"center",padding:"1.7rem 1rem",borderRight:i<3?`1px solid ${T.border}`:"none"}}>
          <div style={{fontSize:"2.2rem",fontWeight:800,fontFamily:T.sans,background:`linear-gradient(135deg,${s.color},white)`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",lineHeight:1,marginBottom:".3rem"}}>{s.val}</div>
          <div style={{fontSize:".68rem",color:T.dim,fontFamily:T.mono,letterSpacing:".08em",textTransform:"uppercase"}}>{s.label}</div>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   HERO
═══════════════════════════════════════════════════════ */
function Hero({go}){
  const typed=useTypewriter(["Clinical Talent","SDTM Experts","ADaM Specialists","CDM Managers","Biostatisticians"],70,2100);
  return (
    <section style={{minHeight:"100vh",display:"flex",alignItems:"center",padding:"9rem 2rem 5rem",position:"relative",zIndex:1}}>
      <div style={{maxWidth:1260,margin:"0 auto",width:"100%"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"5rem",alignItems:"center"}}>

          {/* LEFT */}
          <div style={{animation:"fadeUp .8s ease both"}}>
            {/* Invotrx badge */}
            <div style={{marginBottom:"1.4rem"}}>
              <span style={{display:"inline-flex",alignItems:"center",gap:".55rem",background:"rgba(240,180,41,.1)",border:"1px solid rgba(240,180,41,.32)",borderRadius:20,padding:".3rem .95rem",fontSize:".67rem",color:T.gold,fontFamily:T.mono,letterSpacing:".1em",textTransform:"uppercase"}}>
                <span style={{width:5,height:5,borderRadius:"50%",background:T.gold,boxShadow:`0 0 7px ${T.gold}`,display:"inline-block",animation:"pulse1 1.8s ease-in-out infinite"}} />
                An Invotrx Global Initiative
              </span>
            </div>

            <Chip style={{marginBottom:"1.2rem"}}>AI · NLP · Clinical Intelligence</Chip>

            <h1 style={{fontFamily:T.sans,fontSize:"clamp(2.5rem,5.2vw,4rem)",fontWeight:800,lineHeight:1.08,color:T.white,marginBottom:"1rem",letterSpacing:"-.04em"}}>
              AI-Powered<br/>
              <span style={{background:`linear-gradient(135deg,${T.teal},${T.gold},${T.sky})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundSize:"200%",animation:"gradShift 5s ease infinite"}}>Talent Intelligence</span><br/>
              Platform
            </h1>

            {/* Typewriter row */}
            <div style={{display:"flex",alignItems:"center",gap:".7rem",marginBottom:"1.4rem"}}>
              <span style={{color:T.dim,fontSize:"1rem",fontFamily:T.sans}}>Find your</span>
              <span style={{fontFamily:T.sans,fontSize:"1.05rem",fontWeight:700,color:T.tealL,minWidth:200,display:"inline-block"}}>
                {typed}<span style={{animation:"blink 1s step-end infinite",color:T.teal}}>|</span>
              </span>
            </div>

            <p style={{fontSize:".94rem",color:T.dim,lineHeight:1.85,maxWidth:470,marginBottom:"2.3rem",fontFamily:T.sans}}>
              Our AI and NLP platform instantly connects{" "}
              <span style={{color:T.tealL,fontWeight:600}}>pre-vetted global expertise</span>{" "}
              to your on-demand clinical resource needs — faster, smarter, and more precise than traditional staffing.
            </p>

            <div style={{display:"flex",gap:".9rem",flexWrap:"wrap"}}>
              <Btn onClick={()=>go("Solutions")}>Explore Platform ↓</Btn>
              <Btn outline>Watch Demo →</Btn>
            </div>

            <div style={{display:"flex",gap:"1.4rem",marginTop:"2rem",flexWrap:"wrap"}}>
              {["CDISC Verified","ISO 27001","GDPR Compliant"].map(b=>(
                <div key={b} style={{display:"flex",alignItems:"center",gap:".38rem"}}>
                  <span style={{color:T.emerald,fontSize:".7rem"}}>✓</span>
                  <span style={{color:T.muted,fontSize:".7rem",fontFamily:T.mono,letterSpacing:".06em"}}>{b}</span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT */}
          <div style={{animation:"fadeUp .8s ease .15s both"}}>
            <AIEngineCard />
          </div>
        </div>

        <StatStrip />
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   WHY RI8FIT
═══════════════════════════════════════════════════════ */
function WhySection(){
  const [ref,iv]=useInView(.1);
  const pts=[
    {icon:"🧠",title:"AI + NLP Engine",desc:"Proprietary NLP that understands SDTM, ADaM, CDISC, and regulatory submission nuances — not just keywords.",color:T.teal},
    {icon:"⚡",title:"72-Hour Matching",desc:"Pre-vetted global clinical experts connected to your on-demand resource needs in under 72 hours, guaranteed.",color:T.gold},
    {icon:"🌍",title:"Global Talent Pool",desc:"5,000+ verified professionals across India, US, UK, EU, and APAC — ready to mobilize for any engagement model.",color:T.sky},
    {icon:"🎯",title:"Precision Fit",desc:"Multi-dimensional scoring — CDISC depth, regulatory awareness, domain fit — beyond years of experience alone.",color:T.violet},
  ];
  return (
    <section ref={ref} style={{padding:"7rem 2rem",position:"relative",zIndex:1}}>
      <div style={{maxWidth:1260,margin:"0 auto"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6rem",alignItems:"center"}}>
          <div>
            <Chip color={T.gold}>Why Ri8FIT?</Chip>
            <h2 style={{fontFamily:T.sans,fontSize:"clamp(1.9rem,3.8vw,2.9rem)",fontWeight:800,color:T.white,margin:"1rem 0 1.1rem",lineHeight:1.15,letterSpacing:"-.03em"}}>
              Not Just Staffing.<br/><span style={{color:T.tealL}}>Intelligence.</span>
            </h2>
            <p style={{color:T.dim,lineHeight:1.85,fontSize:".93rem",marginBottom:"2rem",fontFamily:T.sans}}>
              Our AI and NLP platform addresses talent acquisition challenges through three specialized modules — optimizing every dimension of clinical talent placement.
            </p>
            <Btn>See How It Works →</Btn>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
            {pts.map((p,i)=>(
              <GCard key={i} glow={p.color} style={{padding:"1.5rem",opacity:iv?1:0,transform:iv?"translateY(0)":"translateY(26px)",transition:`all .55s cubic-bezier(.4,0,.2,1) ${i*.1}s`}}>
                <div style={{width:44,height:44,borderRadius:11,background:`${p.color}18`,border:`1px solid ${p.color}33`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.25rem",marginBottom:".9rem"}}>{p.icon}</div>
                <div style={{fontWeight:700,color:T.white,fontSize:".87rem",marginBottom:".42rem",fontFamily:T.sans}}>{p.title}</div>
                <p style={{color:T.dim,fontSize:".76rem",lineHeight:1.7,fontFamily:T.sans}}>{p.desc}</p>
              </GCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   AI MODULES  (interactive tabbed panel)
═══════════════════════════════════════════════════════ */
const MODS=[
  {num:"01",name:"SkillIntel",tag:"Intelligent Profile Matching",desc:"An intelligent platform that efficiently matches candidate profiles with extensive client parameters and captures the right expertise.",icon:"🧠",color:T.teal,features:["AI profile-to-parameter matching","CDISC skill fingerprinting","Real-time candidate scoring","Competency gap mapping","Multi-dimensional ranking"]},
  {num:"02",name:"SkillREQ",tag:"Job Requirement Intelligence",desc:"An intelligent platform that fine-tunes your job needs to match with top-line candidates using NLP-driven requirement parsing.",icon:"🎯",color:T.gold,features:["NLP-powered JD parsing","Auto-requirement refinement","Benchmark calibration","Multi-region optimization","Instant shortlisting"]},
  {num:"03",name:"SkillEval",tag:"Functional Skill Assessment",desc:"An assessment platform to evaluate an individual's functional skills along with comprehensive skill gap analysis.",icon:"📊",color:T.sky,features:["Domain-specific evaluations","Automated skill gap reports","SDTM / ADaM / CDM tests","Continuous learning paths","Regulatory readiness scoring"]},
];

function ModulesSection(){
  const [active,setActive]=useState(0);
  const [ref,iv]=useInView(.08);
  const m=MODS[active];
  return (
    <section ref={ref} style={{padding:"7rem 2rem",position:"relative",zIndex:1}}>
      <div style={{maxWidth:1260,margin:"0 auto"}}>
        <div style={{height:1,background:`linear-gradient(90deg,transparent,${T.border},transparent)`,marginBottom:"6rem"}} />
        <div style={{textAlign:"center",marginBottom:"3.5rem"}}>
          <Chip color={T.teal}>AI-Powered Solutions</Chip>
          <h2 style={{fontFamily:T.sans,fontSize:"clamp(1.9rem,3.8vw,3rem)",fontWeight:800,color:T.white,margin:"1rem 0 .9rem",letterSpacing:"-.03em"}}>Three Modules. One Platform.</h2>
          <p style={{color:T.dim,maxWidth:520,margin:"0 auto",lineHeight:1.8,fontFamily:T.sans,fontSize:".92rem"}}>Our proprietary AI and NLP-enabled platform addresses talent acquisition challenges through three specialized modules focused on optimizing skillsets.</p>
        </div>

        {/* Tab selector */}
        <div style={{display:"flex",justifyContent:"center",gap:".45rem",marginBottom:"3rem",background:"rgba(255,255,255,.025)",border:`1px solid ${T.border}`,borderRadius:13,padding:".38rem",maxWidth:420,margin:"0 auto 3rem"}}>
          {MODS.map((mod,i)=>(
            <button key={mod.num} onClick={()=>setActive(i)} style={{flex:1,padding:".65rem",background:active===i?`${mod.color}1c`:"transparent",border:active===i?`1px solid ${mod.color}50`:"1px solid transparent",borderRadius:9,cursor:"pointer",color:active===i?mod.color:T.muted,fontFamily:T.sans,fontWeight:700,fontSize:".77rem",transition:"all .28s"}}>{mod.name}</button>
          ))}
        </div>

        {/* Detail panel */}
        <div key={active} style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"3rem",alignItems:"center",marginBottom:"3.5rem",animation:"fadeUp .42s ease both"}}>
          <div>
            <div style={{display:"flex",alignItems:"center",gap:"1rem",marginBottom:"1.3rem"}}>
              <div style={{width:68,height:68,borderRadius:17,background:`${m.color}18`,border:`1px solid ${m.color}44`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.9rem"}}>{m.icon}</div>
              <div>
                <div style={{fontSize:".6rem",color:m.color,letterSpacing:".12em",textTransform:"uppercase",fontWeight:700,fontFamily:T.mono}}>{m.num} / {m.tag}</div>
                <div style={{fontFamily:T.sans,fontSize:"1.85rem",fontWeight:800,color:T.white,letterSpacing:"-.03em"}}>{m.name}</div>
              </div>
            </div>
            <p style={{color:T.dim,fontSize:".95rem",lineHeight:1.82,marginBottom:"2rem",fontFamily:T.sans}}>{m.desc}</p>
            <Btn color={m.color}>Explore {m.name} →</Btn>
          </div>

          <GCard glow={m.color} style={{padding:"1.75rem"}}>
            <div style={{fontSize:".6rem",color:m.color,fontFamily:T.mono,letterSpacing:".1em",textTransform:"uppercase",marginBottom:"1rem"}}>Core Capabilities</div>
            <div style={{display:"flex",flexDirection:"column",gap:".65rem"}}>
              {m.features.map((f,j)=>(
                <div key={j} style={{display:"flex",gap:".7rem",alignItems:"center",padding:".72rem .88rem",background:"rgba(255,255,255,.025)",borderRadius:9,border:`1px solid ${T.border}`,animation:`fadeUp .38s ease ${j*.07}s both`}}>
                  <div style={{width:20,height:20,borderRadius:5,background:`${m.color}1c`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    <span style={{color:m.color,fontSize:".6rem"}}>◆</span>
                  </div>
                  <span style={{color:T.white,fontSize:".83rem",fontFamily:T.sans,fontWeight:500}}>{f}</span>
                </div>
              ))}
            </div>
          </GCard>
        </div>

        {/* Cards row */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"1.1rem"}}>
          {MODS.map((mod,i)=>(
            <GCard key={mod.num} glow={mod.color} onClick={()=>setActive(i)} style={{padding:"1.7rem",cursor:"pointer",border:active===i?`1px solid ${mod.color}55`:undefined,opacity:iv?1:0,transform:iv?"translateY(0)":"translateY(28px)",transition:`all .55s cubic-bezier(.4,0,.2,1) ${i*.13}s`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"1rem"}}>
                <div style={{width:48,height:48,borderRadius:13,background:`${mod.color}18`,border:`1px solid ${mod.color}33`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.45rem"}}>{mod.icon}</div>
                <span style={{fontFamily:T.mono,fontSize:"1.85rem",fontWeight:800,color:`${mod.color}18`,lineHeight:1}}>{mod.num}</span>
              </div>
              <div style={{fontFamily:T.sans,fontSize:"1.15rem",fontWeight:700,color:mod.color,marginBottom:".22rem"}}>{mod.name}</div>
              <div style={{fontSize:".62rem",color:T.muted,fontFamily:T.mono,letterSpacing:".07em",textTransform:"uppercase",marginBottom:".65rem"}}>{mod.tag}</div>
              <p style={{color:T.dim,fontSize:".8rem",lineHeight:1.7,fontFamily:T.sans}}>{mod.desc.slice(0,90)}…</p>
              <div style={{height:2,background:`linear-gradient(90deg,${mod.color}99,transparent)`,borderRadius:2,marginTop:"1.3rem"}} />
            </GCard>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   ENGAGEMENT MODELS
═══════════════════════════════════════════════════════ */
function EngagementSection(){
  const [ref,iv]=useInView(.08);
  const models=[
    {title:"Full Time Employee",icon:"👤",color:T.teal,desc:"Permanent placement of pre-vetted clinical data professionals. AI-matched fitment scores and CDISC skill certification included.",tags:["Long-term","Full benefits","Direct hire","AI-matched"],stat:"92%",sl:"Retention Rate"},
    {title:"Contract Employee",icon:"📋",color:T.gold,desc:"Short to long-term contract roles for SDTM, ADaM, SAS, and CDM specialists. AI-matched within 72 hours from our pre-vetted global bench.",tags:["Flexible duration","<72hr deploy","Global talent","On-demand"],stat:"72hr",sl:"Match Time"},
    {title:"FSP Managed Services",icon:"🏗️",color:T.sky,desc:"Full FSP model — Ri8FIT orchestrates entire global delivery teams across multiple regions through scalable, value-driven engagement.",tags:["Multi-region","Team build-out","Managed","Scalable"],stat:"50+",sl:"Active Teams"},
  ];
  return (
    <section ref={ref} style={{padding:"7rem 2rem",position:"relative",zIndex:1}}>
      <div style={{maxWidth:1260,margin:"0 auto"}}>
        <div style={{textAlign:"center",marginBottom:"3.8rem"}}>
          <Chip color={T.emerald}>Engagement Models</Chip>
          <h2 style={{fontFamily:T.sans,fontSize:"clamp(1.9rem,3.8vw,2.9rem)",fontWeight:800,color:T.white,margin:"1rem 0 .9rem",letterSpacing:"-.03em"}}>Source Talent & Orchestrate<br/>Global Delivery Teams</h2>
          <p style={{color:T.dim,maxWidth:520,margin:"0 auto",lineHeight:1.8,fontFamily:T.sans,fontSize:".92rem"}}>Through scalable and value-driven engagement models across multiple regions.</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"1.4rem"}}>
          {models.map((m,i)=>(
            <GCard key={i} glow={m.color} style={{padding:"2.1rem",opacity:iv?1:0,transform:iv?"translateY(0)":"translateY(28px)",transition:`all .55s cubic-bezier(.4,0,.2,1) ${i*.13}s`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"1.3rem"}}>
                <div style={{width:54,height:54,borderRadius:15,background:`${m.color}18`,border:`1px solid ${m.color}33`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.65rem"}}>{m.icon}</div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontFamily:T.sans,fontSize:"1.45rem",fontWeight:800,color:m.color}}>{m.stat}</div>
                  <div style={{fontSize:".6rem",color:T.muted,fontFamily:T.mono,letterSpacing:".07em"}}>{m.sl}</div>
                </div>
              </div>
              <h3 style={{fontFamily:T.sans,fontSize:"1.05rem",fontWeight:700,color:T.white,marginBottom:".7rem"}}>{m.title}</h3>
              <p style={{color:T.dim,fontSize:".82rem",lineHeight:1.75,marginBottom:"1.2rem",fontFamily:T.sans}}>{m.desc}</p>
              <div style={{display:"flex",flexWrap:"wrap",gap:".38rem"}}>
                {m.tags.map((t,j)=><span key={j} style={{fontSize:".6rem",fontFamily:T.mono,letterSpacing:".06em",background:`${m.color}10`,color:m.color,border:`1px solid ${m.color}28`,padding:".17rem .55rem",borderRadius:20}}>{t}</span>)}
              </div>
              <div style={{height:2,background:`linear-gradient(90deg,${m.color}88,transparent)`,borderRadius:2,marginTop:"1.5rem"}} />
            </GCard>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   INVOTRX RELATIONSHIP
═══════════════════════════════════════════════════════ */
function InvotrxSection(){
  const [ref,iv]=useInView(.18);
  return (
    <section ref={ref} style={{padding:"5rem 2rem",position:"relative",zIndex:1}}>
      <div style={{maxWidth:1260,margin:"0 auto"}}>
        <div style={{background:"linear-gradient(135deg,rgba(20,184,166,.08),rgba(240,180,41,.05),rgba(56,189,248,.04))",border:`1px solid rgba(20,184,166,.2)`,borderRadius:22,padding:"3.5rem",display:"grid",gridTemplateColumns:"1.2fr 1fr",gap:"3rem",alignItems:"center",opacity:iv?1:0,transform:iv?"translateY(0)":"translateY(28px)",transition:"all .75s cubic-bezier(.4,0,.2,1)",backdropFilter:"blur(18px)",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",top:-90,right:-90,width:340,height:340,borderRadius:"50%",background:"radial-gradient(circle,rgba(240,180,41,.05),transparent 70%)",pointerEvents:"none"}} />
          <div>
            <Chip color={T.gold}>Global Infrastructure</Chip>
            <h3 style={{fontFamily:T.sans,fontSize:"clamp(1.55rem,2.8vw,2.2rem)",fontWeight:800,color:T.white,margin:"1rem 0",letterSpacing:"-.03em"}}>
              Powered by{" "}
              <span style={{background:`linear-gradient(135deg,${T.gold},${T.goldL})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Invotrx Global</span>
            </h3>
            <p style={{color:T.dim,lineHeight:1.85,fontSize:".9rem",marginBottom:"1.1rem",fontFamily:T.sans}}>
              Ri8FIT is the AI-driven intelligence platform within the <strong style={{color:T.gold}}>Invotrx</strong> global ecosystem. When payments, contracts, compliance, cross-border delivery, or FSP managed services are involved — Invotrx Global handles it all.
            </p>
            <p style={{color:T.muted,lineHeight:1.8,fontSize:".84rem",fontFamily:T.sans}}>Ri8FIT is your smart front-door. Invotrx is the global backbone.</p>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:".8rem"}}>
            {[
              {icon:"💳",label:"Payments & Billing",sub:"Invotrx Global Finance",color:T.gold},
              {icon:"📜",label:"Contracts & Compliance",sub:"Invotrx Legal",color:T.tealL},
              {icon:"🌍",label:"Multi-Region Delivery",sub:"Invotrx Operations",color:T.sky},
              {icon:"🤝",label:"Enterprise Partnerships",sub:"Invotrx Business",color:T.violet},
            ].map((item,i)=>(
              <div key={i} style={{display:"flex",gap:".82rem",alignItems:"center",background:`${item.color}08`,border:`1px solid ${item.color}1e`,borderRadius:11,padding:".7rem .95rem",transition:"background .22s",cursor:"default"}}
                onMouseEnter={e=>e.currentTarget.style.background=`${item.color}14`}
                onMouseLeave={e=>e.currentTarget.style.background=`${item.color}08`}>
                <span style={{fontSize:"1.1rem"}}>{item.icon}</span>
                <div>
                  <div style={{color:T.white,fontSize:".8rem",fontWeight:600,fontFamily:T.sans}}>{item.label}</div>
                  <div style={{color:item.color,fontSize:".6rem",fontFamily:T.mono,letterSpacing:".07em"}}>{item.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   PROCESS FLOW (How It Works)
═══════════════════════════════════════════════════════ */
function ProcessSection(){
  const [ref,iv]=useInView(.12);
  const steps=[
    {n:"01",title:"Submit Requirement",desc:"SkillREQ parses your JD using NLP to extract and refine exact competency needs.",icon:"📝",color:T.teal},
    {n:"02",title:"AI Matches Profiles",desc:"SkillIntel scans our verified network and ranks candidates by multi-dimensional skill alignment.",icon:"🤖",color:T.gold},
    {n:"03",title:"Evaluate & Shortlist",desc:"SkillEval runs domain-specific assessments and delivers gap analysis reports instantly.",icon:"🔬",color:T.sky},
    {n:"04",title:"Hire & Onboard",desc:"Invotrx handles contracts, compliance, billing, and global delivery orchestration end-to-end.",icon:"✅",color:T.emerald},
  ];
  return (
    <section ref={ref} style={{padding:"6rem 2rem",position:"relative",zIndex:1}}>
      <div style={{maxWidth:1100,margin:"0 auto"}}>
        <div style={{textAlign:"center",marginBottom:"4rem"}}>
          <Chip color={T.sky}>Process</Chip>
          <h2 style={{fontFamily:T.sans,fontSize:"clamp(1.9rem,3.8vw,2.9rem)",fontWeight:800,color:T.white,margin:"1rem 0",letterSpacing:"-.03em"}}>How Ri8FIT Works</h2>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"1.1rem",position:"relative"}}>
          <div style={{position:"absolute",top:42,left:"12%",right:"12%",height:1,background:`linear-gradient(90deg,${T.teal}55,${T.gold}55)`,zIndex:0}} />
          {steps.map((s,i)=>(
            <div key={i} style={{textAlign:"center",position:"relative",zIndex:1,opacity:iv?1:0,transform:iv?"translateY(0)":"translateY(22px)",transition:`all .55s cubic-bezier(.4,0,.2,1) ${i*.12}s`}}>
              <div style={{width:86,height:86,borderRadius:"50%",margin:"0 auto 1.3rem",background:T.bg1,border:`2px solid ${s.color}55`,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",boxShadow:`0 0 28px ${s.color}1e`}}>
                <div style={{fontSize:"1.5rem"}}>{s.icon}</div>
                <div style={{fontSize:".55rem",fontFamily:T.mono,color:s.color,letterSpacing:".1em"}}>{s.n}</div>
              </div>
              <h3 style={{fontWeight:700,color:T.white,fontSize:".9rem",marginBottom:".55rem",fontFamily:T.sans}}>{s.title}</h3>
              <p style={{color:T.dim,fontSize:".76rem",lineHeight:1.7,fontFamily:T.sans}}>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   THERAPEUTIC CLOUD  (dynamic hover)
═══════════════════════════════════════════════════════ */
function TherapeticCloud(){
  const areas=["Oncology","Rare Disease","Cardiovascular","Neurology","Immunology","Infectious Disease","Respiratory","Endocrinology","Hematology","Gastrointestinal","Women's Health","Medical Devices","Vaccine","Cell & Gene Therapy","Ophthalmology","HEOR / RWE"];
  const cols=[T.teal,T.gold,T.sky,T.violet,T.rose,T.emerald];
  const [act,setAct]=useState(null);
  return (
    <section style={{padding:"5rem 2rem 7rem",position:"relative",zIndex:1}}>
      <div style={{maxWidth:1100,margin:"0 auto",textAlign:"center"}}>
        <Chip color={T.tealL}>AI Coverage</Chip>
        <h2 style={{fontFamily:T.sans,fontSize:"clamp(1.8rem,3.5vw,2.7rem)",fontWeight:800,color:T.white,margin:"1rem 0 .8rem",letterSpacing:"-.03em"}}>NLP-Trained Across All Therapeutic Areas</h2>
        <p style={{color:T.dim,fontSize:".88rem",marginBottom:"2.4rem",lineHeight:1.7,fontFamily:T.sans}}>Hover to explore — Ri8FIT covers every stage of drug and device development.</p>
        <div style={{display:"flex",flexWrap:"wrap",gap:".6rem",justifyContent:"center"}}>
          {areas.map((ta,i)=>{
            const c=cols[i%cols.length];
            const on=act===i;
            return (
              <span key={i} onMouseEnter={()=>setAct(i)} onMouseLeave={()=>setAct(null)}
                style={{background:on?`${c}1c`:"rgba(255,255,255,.03)",color:on?c:T.dim,border:`1px solid ${on?c+"50":T.border}`,padding:".45rem 1rem",borderRadius:22,fontSize:".78rem",fontFamily:T.sans,fontWeight:500,cursor:"default",transition:"all .2s cubic-bezier(.4,0,.2,1)",transform:on?"translateY(-3px) scale(1.04)":"none",boxShadow:on?`0 6px 18px ${c}1c`:"none",whiteSpace:"nowrap"}}>{ta}</span>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   CTA  — with live email input
═══════════════════════════════════════════════════════ */
function CTASection(){
  const [email,setEmail]=useState(""); const [done,setDone]=useState(false);
  return (
    <section style={{padding:"6rem 2rem 8rem",position:"relative",zIndex:1}}>
      <div style={{maxWidth:800,margin:"0 auto",textAlign:"center"}}>
        <div style={{background:`linear-gradient(135deg,rgba(20,184,166,.1),rgba(240,180,41,.06))`,border:`1px solid rgba(20,184,166,.25)`,borderRadius:26,padding:"4.5rem 3rem",backdropFilter:"blur(20px)",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",top:-110,left:"50%",transform:"translateX(-50%)",width:480,height:280,borderRadius:"50%",background:`radial-gradient(circle,${T.tealG},transparent 65%)`,pointerEvents:"none"}} />
          <Chip style={{marginBottom:"1.2rem"}}>Get Started</Chip>
          <h2 style={{fontFamily:T.sans,fontSize:"clamp(1.9rem,3.8vw,2.9rem)",fontWeight:800,color:T.white,margin:"1rem 0",letterSpacing:"-.03em"}}>
            Ready for AI-Driven<br/>
            <span style={{background:`linear-gradient(135deg,${T.tealL},${T.goldL})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Clinical Talent?</span>
          </h2>
          <p style={{color:T.dim,fontSize:".92rem",lineHeight:1.82,marginBottom:"2.3rem",fontFamily:T.sans}}>Let SkillIntel, SkillREQ, and SkillEval solve your toughest clinical staffing challenges.</p>
          {!done?(
            <div style={{display:"flex",gap:".75rem",justifyContent:"center",flexWrap:"wrap"}}>
              <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="your@company.com"
                style={{padding:".75rem 1.15rem",borderRadius:9,border:`1px solid ${T.border}`,background:"rgba(255,255,255,.05)",color:T.white,fontSize:".87rem",fontFamily:T.sans,outline:"none",width:248,backdropFilter:"blur(10px)"}}
                onFocus={e=>e.target.style.borderColor=T.teal}
                onBlur={e=>e.target.style.borderColor=T.border} />
              <Btn onClick={()=>email&&setDone(true)}>Request Demo →</Btn>
              <Btn outline>Talk to Sales</Btn>
            </div>
          ):(
            <div style={{padding:"1.1rem 2rem",background:`${T.emerald}18`,border:`1px solid ${T.emerald}44`,borderRadius:11,color:T.emerald,fontFamily:T.mono,fontSize:".82rem",display:"inline-block"}}>✓ We'll be in touch within 24 hours!</div>
          )}
          <div style={{display:"flex",gap:"1.8rem",justifyContent:"center",marginTop:"2rem",flexWrap:"wrap"}}>
            {["No commitment required","Free platform demo","Invotrx-backed"].map(t=>(
              <div key={t} style={{display:"flex",alignItems:"center",gap:".38rem"}}>
                <span style={{color:T.emerald,fontSize:".68rem"}}>✓</span>
                <span style={{color:T.muted,fontSize:".68rem",fontFamily:T.mono}}>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   FOOTER
═══════════════════════════════════════════════════════ */
function Footer({go}){
  return (
    <footer style={{background:T.bg0,borderTop:`1px solid ${T.border}`,padding:"3.5rem 2rem 2rem",position:"relative",zIndex:1}}>
      <div style={{maxWidth:1260,margin:"0 auto"}}>
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr",gap:"2.4rem",marginBottom:"3rem"}}>
          <div>
            <div style={{display:"flex",alignItems:"center",gap:".75rem",marginBottom:"1.1rem",cursor:"pointer"}} onClick={()=>go("home")}>
              <div style={{width:36,height:36,borderRadius:10,background:`linear-gradient(135deg,${T.teal},${T.gold})`,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 0 18px ${T.tealG}`}}>
                <span style={{color:"#0d1117",fontWeight:900,fontSize:".88rem",fontFamily:T.sans}}>R8</span>
              </div>
              <div>
                <div style={{fontFamily:T.sans,fontSize:"1.1rem",fontWeight:800,color:T.white,letterSpacing:"-.03em"}}>Ri8<span style={{background:`linear-gradient(135deg,${T.tealL},${T.goldL})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>FIT</span></div>
                <div style={{fontSize:".5rem",color:T.muted,letterSpacing:".14em",textTransform:"uppercase",fontFamily:T.mono}}>by Invotrx Global</div>
              </div>
            </div>
            <p style={{fontSize:".79rem",lineHeight:1.75,color:T.muted,maxWidth:220,fontFamily:T.sans}}>AI & NLP-driven clinical talent intelligence. Pre-vetted experts. Global delivery.</p>
          </div>
          {[
            {head:"Platform",links:["SkillIntel","SkillREQ","SkillEval","API Access","Integrations"]},
            {head:"Company",links:["About Ri8FIT","Invotrx Global","Blog","Careers","Contact"]},
            {head:"Legal",links:["Privacy Policy","Terms","GDPR","Data Security","Cookies"]},
          ].map(({head,links})=>(
            <div key={head}>
              <div style={{fontSize:".6rem",fontWeight:700,letterSpacing:".14em",textTransform:"uppercase",color:T.teal,marginBottom:"1rem",fontFamily:T.mono}}>{head}</div>
              <div style={{display:"flex",flexDirection:"column",gap:".58rem"}}>
                {links.map(l=><span key={l} style={{color:T.muted,fontSize:".8rem",cursor:"pointer",fontFamily:T.sans,transition:"color .18s"}} onMouseEnter={e=>e.currentTarget.style.color=T.white} onMouseLeave={e=>e.currentTarget.style.color=T.muted}>{l}</span>)}
              </div>
            </div>
          ))}
        </div>
        <div style={{borderTop:`1px solid ${T.border}`,paddingTop:"1.3rem",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"1rem"}}>
          <span style={{fontSize:".72rem",color:T.muted,fontFamily:T.mono}}>© 2025 Ri8FIT · An Invotrx Global Initiative. All Rights Reserved.</span>
          <div style={{display:"flex",gap:".45rem",alignItems:"center"}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:T.emerald,boxShadow:`0 0 7px ${T.emerald}`,animation:"pulse1 2s ease-in-out infinite"}} />
            <span style={{fontSize:".67rem",color:T.muted,fontFamily:T.mono}}>All systems operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════════════════════
   ROOT
═══════════════════════════════════════════════════════ */
export default function App(){
  const [page,setPage]=useState("home");
  const go=p=>{setPage(p);window.scrollTo({top:0,behavior:"smooth"});};

  return (
    <div style={{background:T.bg0,minHeight:"100vh",color:T.white,overflowX:"hidden",position:"relative"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&family=Cormorant+Garamond:wght@400;600&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        html,body,#root{width:100%;margin:0;padding:0;background:${T.bg0};}
        ::-webkit-scrollbar{width:4px;}
        ::-webkit-scrollbar-thumb{background:${T.teal}55;border-radius:10px;}
        ::selection{background:${T.tealG};color:${T.white};}

        @keyframes blob1{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(45px,-55px) scale(1.07)}66%{transform:translate(-28px,30px) scale(.96)}}
        @keyframes blob2{0%,100%{transform:translate(0,0)}50%{transform:translate(-52px,-42px) scale(1.1)}}
        @keyframes blob3{0%,100%{transform:translate(0,0)}50%{transform:translate(34px,44px)}}
        @keyframes blob4{0%,100%{transform:translate(0,0)}50%{transform:translate(-20px,28px) scale(1.05)}}

        @keyframes gradShift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse1{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.8)}}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}

        @media(max-width:960px){
          [class*="hero-grid"],[class*="why-grid"],[class*="module-det"],[class*="invotrx-g"]{grid-template-columns:1fr!important;}
          [class*="eng-g"],[class*="mod-c"],[class*="stat-s"],[class*="proc-g"]{grid-template-columns:1fr!important;}
          [class*="footer-g"]{grid-template-columns:1fr 1fr!important;}
        }
      `}</style>

      <AuroraCanvas />
      <ParticleField />
      <Blobs />
      <Nav page={page} go={go} />

      {page==="home"    && <><Hero go={go}/><WhySection/><ModulesSection/><EngagementSection/><InvotrxSection/><ProcessSection/><TherapeticCloud/><CTASection/></>}
      {page==="Solutions"&&<div style={{paddingTop:"8rem"}}><ModulesSection/><EngagementSection/></div>}
      {page==="Platform" &&<div style={{paddingTop:"8rem"}}><WhySection/><ModulesSection/></div>}
      {page==="About"    &&<div style={{paddingTop:"8rem"}}><InvotrxSection/><TherapeticCloud/></div>}
      {page==="Pricing"  &&<div style={{paddingTop:"14rem",textAlign:"center",position:"relative",zIndex:1}}><Chip color={T.tealL}>Pricing</Chip><h2 style={{fontFamily:T.sans,fontSize:"2.4rem",color:T.white,margin:"1.4rem 0 .9rem",fontWeight:800}}>Coming Soon</h2><p style={{color:T.dim,fontFamily:T.sans}}>Contact Invotrx Global for enterprise pricing.</p></div>}

      <Footer go={go} />
    </div>
  );
}