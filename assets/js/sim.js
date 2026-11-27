/* =====================================================================
   sim.js — an agent-level simulation of the same cycle.

   The equations on the model tab give the average. This runs the thing
   as a crowd of individual projects moving between stations, the way a
   NetLogo or Vensim model is watched rather than solved, so queues can
   be seen forming and clearing. One dot is one project. Instrument
   counts are scaled down from the national settings by the same factor
   as the number of projects, so the congestion on screen matches the
   congestion in the equations.
   ===================================================================== */

function makeSim(canvas, getParams, getState){
  const SHOW = 64;                   // projects drawn on screen
  const DT   = 0.2;                  // days per tick
  const cols = {design:"#7E93A8", build:"#C07D93", test:"#C09A5E", learn:"#3F7F80", done:"#4E8A6B"};

  const STATIONS = [
    {k:"design", name:"Design",  x:0.13, y:0.24},
    {k:"build",  name:"Build",   x:0.50, y:0.14},
    {k:"seq",    name:"Sequence",x:0.845,y:0.30},
    {k:"ms",     name:"Mass spec",x:0.845,y:0.62},
    {k:"cryo",   name:"Structure",x:0.56, y:0.80},
    {k:"learn",  name:"Learn",   x:0.16, y:0.70}
  ];
  const stat = k => STATIONS.find(s=>s.k===k);

  let agents=[], servers={}, t=0, running=false, speed=3, raf=null;
  let completed=0, validated=0, cycleTimes=[], lastCycle=0;
  const trace = makeTrace(document.getElementById("simTrace"),
      {labels:["cycle time (days)","projects waiting","validated designs ×10"],
       colors:["#A8546F","#C09A5E","#4E8A6B"], max:90});

  /* Scaling the national settings down to the screen.
     A whole number of instruments has to be drawn, but the proportional count
     is usually fractional, so rounding it would change the congestion. The fix
     is to stretch the service time by the same factor the count was rounded up
     by, which keeps throughput, and therefore utilisation, equal to the
     equation model's. One microscope on screen stands for the national fleet,
     and a session on screen stands for its national throughput. */
  function capacities(){
    const p=getParams(), st=getState();
    const f = SHOW / p.projects;
    const openFrac = p.openDays/365 * p.access;
    const mk = (n)=>{ const exact=Math.max(1e-6, n*f*openFrac);
      const whole=Math.max(1, Math.round(exact));
      return {n:whole, stretch:whole/exact}; };
    const seq=mk(p.nSeq), ms=mk(p.nMS), cryo=mk(p.nCryo);
    return {
      // building is a delay in the equations, not a contended resource, so the
      // simulation gives it unlimited slots and the two stay consistent
      build: SHOW,
      seq:seq.n, ms:ms.n, cryo:cryo.n,
      stretch:{seq:seq.stretch, ms:ms.stretch, cryo:cryo.stretch},
      off: st.offshoreBlocked?0:p.offshore
    };
  }

  function serviceTime(k){
    const p=getParams(), st=getState();
    if(k==="design") return TIERS[st.tier].days;
    if(k==="build"){
      const avail=Math.max(0.15,Math.min(1,1-p.chinaShare*p.shock*(1-p.substitution)));
      const asm=(p.asmManual-p.automation*(p.asmManual-1))/avail;
      return p.domShare*p.leadDom+(1-p.domShare)*p.leadImport + asm;
    }
    if(k==="learn") return 5-2*p.automation;
    const base={seq:1.5, ms:1.0, cryo:4.0}[k];
    if(base!=null) return base * (capacities().stretch[k]||1);
    return 1;
  }

  function route(a){
    const p=getParams();
    if(a.stage==="design") return "build";
    if(a.stage==="build")  return "seq";
    if(a.stage==="seq")    return Math.random()<0.5 ? "ms" : nextAfterMs(a);
    if(a.stage==="ms")     return nextAfterMs(a);
    if(a.stage==="cryo")   return "learn";
    return "design";
  }
  function nextAfterMs(){
    // a structure is needed on a minority of cycles, and prediction
    // removes part of that need
    const p=getParams();
    const needStructure = 0.12*(1-p.predShare*0.6);
    return Math.random() < needStructure ? "cryo" : "learn";
  }

  function reset(){
    agents=[]; t=0; completed=0; validated=0; cycleTimes=[]; lastCycle=0;
    servers={}; ["design","build","seq","ms","cryo","learn"].forEach(k=>servers[k]={busy:[],queue:[]});
    for(let i=0;i<SHOW;i++){
      agents.push({id:i, stage:"design", left:serviceTime("design")*Math.random(),
                   started:0, state:"service", jitter:Math.random()*Math.PI*2});
      servers.design.busy.push(i);
    }
    trace.reset(); draw();
  }

  function step(){
    const p=getParams(), cap=capacities();
    const capOf = k => (k==="design"||k==="learn"||k==="build") ? SHOW : (cap[k]||1);
    t+=DT;
    for(const a of agents){
      if(a.state!=="service") continue;
      a.left-=DT;
      if(a.left>0) continue;
      const s=servers[a.stage];
      s.busy=s.busy.filter(i=>i!==a.id);
      let nxt=route(a);
      if(nxt==="learn" && a.stage!=="learn"){ /* measurement finished */ }
      if(a.stage==="learn"){
        completed++;
        const dur=t-a.started; cycleTimes.push(dur); if(cycleTimes.length>40) cycleTimes.shift();
        lastCycle=cycleTimes.reduce((x,y)=>x+y,0)/cycleTimes.length;
        const avail=Math.max(0.15,Math.min(1,1-p.chinaShare*p.shock*(1-p.substitution)));
        const hit=Math.max(0.002,Math.min(0.9,p.hitBase*TIERS[getState().tier].mult*
                   Math.pow(p.dataIndex,0.10)*Math.pow(avail,0.5)));
        if(Math.random()<hit) validated++;
        a.started=t; nxt="design";
      }
      // offshore valve: skip the domestic queue, wait the turnaround instead
      if((nxt==="seq"||nxt==="ms"||nxt==="cryo") && Math.random()<cap.off){
        a.stage=nxt; a.state="service"; a.left=p.offshoreDays; a.offshore=true;
        servers[nxt].busy.push(a.id); continue;
      }
      a.offshore=false; a.stage=nxt; a.state="queue"; servers[nxt].queue.push(a.id);
    }
    for(const k in servers){
      const s=servers[k], c=capOf(k);
      while(s.busy.length<c && s.queue.length){
        const id=s.queue.shift(); const a=agents[id];
        a.state="service"; a.left=serviceTime(k)*(0.65+0.7*Math.random());
        s.busy.push(id);
      }
    }
  }

  function draw(){
    const dpr=window.devicePixelRatio||1;
    const W=canvas.clientWidth, H=Math.round(W*0.52);
    if(canvas.width!==W*dpr||canvas.height!==H*dpr){canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.height=H+"px";}
    const g=canvas.getContext("2d"); g.setTransform(dpr,0,0,dpr,0,0);
    g.clearRect(0,0,W,H);
    const cap=capacities();

    // arrows between stations
    const order=["design","build","seq","ms","cryo","learn"];
    g.strokeStyle="#ECE5E7"; g.lineWidth=1.6;
    const link=(a,b)=>{ const s=stat(a),e=stat(b);
      g.beginPath(); g.moveTo(s.x*W,s.y*H); g.lineTo(e.x*W,e.y*H); g.stroke(); };
    link("design","build"); link("build","seq"); link("seq","ms"); link("ms","cryo");
    link("seq","cryo"); link("cryo","learn"); link("ms","learn"); link("learn","design");

    // agents in service, drifting round their station
    agents.forEach(a=>{
      if(a.state!=="service") return;
      const s=stat(a.stage); if(!s) return;
      const r=15+ (a.id%7)*4.2;
      const ph=t*0.55+a.jitter;
      const x=s.x*W+Math.cos(ph)*r*1.9, y=s.y*H+Math.sin(ph)*r*0.80;
      const c=a.stage==="seq"||a.stage==="ms"||a.stage==="cryo"?cols.test:cols[a.stage]||"#999";
      g.beginPath(); g.arc(x,y,a.offshore?2.6:3.1,0,6.283);
      g.fillStyle=a.offshore?"#fff":c; g.fill();
      if(a.offshore){ g.strokeStyle=c; g.lineWidth=1.3; g.stroke(); }
    });

    // station boxes
    STATIONS.forEach(s=>{
      const x=s.x*W, y=s.y*H, bw=Math.max(72,W*0.115), bh=34;
      const srv=servers[s.k]||{busy:[],queue:[]};
      const c=s.k==="seq"||s.k==="ms"||s.k==="cryo"?cols.test:cols[s.k]||"#999";
      const capN=(s.k==="design"||s.k==="learn"||s.k==="build")?SHOW:(cap[s.k]||1);
      const util=capN?srv.busy.length/capN:0;
      g.fillStyle="#fff"; g.strokeStyle= util>0.9?"#B35A5A": util>0.7?"#C09A5E":"#ECE5E7";
      g.lineWidth= util>0.7?2:1.2;
      roundRect(g,x-bw/2,y-bh/2,bw,bh,8); g.fill(); g.stroke();
      g.fillStyle="#2B2630"; g.font="600 10.5px system-ui"; g.textAlign="center";
      g.fillText(s.name,x,y-3);
      g.fillStyle="#8A8290"; g.font="9.5px system-ui";
      const qs=srv.queue.length;
      g.fillText((s.k==="design"||s.k==="learn"||s.k==="build")?`${srv.busy.length} active`
        :`${srv.busy.length}/${capN} busy · ${qs} waiting`, x, y+10);
      // queue pile
      if(qs){
        g.fillStyle=cols.test;
        for(let i=0;i<Math.min(qs,26);i++){
          const px=x-bw/2+4+(i%13)*5.4, py=y+bh/2+6+Math.floor(i/13)*6;
          g.beginPath(); g.arc(px,py,2.1,0,6.283); g.fill();
        }
        if(qs>26){ g.fillStyle="#8A8290"; g.font="9px system-ui"; g.textAlign="left";
          g.fillText("+"+(qs-26), x-bw/2+4+13*5.4, y+bh/2+10); g.textAlign="center"; }
      }
    });

    // clock
    g.textAlign="left"; g.fillStyle="#8A8290"; g.font="10px system-ui";
    g.fillText(`day ${t.toFixed(0)} · ${completed} cycles finished · ${validated} designs validated`, 8, H-8);
    if(lastCycle){ g.fillStyle="#8B3F5B"; g.font="600 10px system-ui"; g.textAlign="right";
      g.fillText(`observed cycle: ${lastCycle.toFixed(1)} days`, W-8, H-8); }
  }

  function roundRect(g,x,y,w,h,r){
    g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r);
    g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath();
  }

  let acc=0, lastTs=0, plotAcc=0;
  function frame(ts){
    if(!running){ raf=null; return; }
    const dtr=Math.min(60,(ts-lastTs)||16); lastTs=ts;
    acc+=dtr*speed/16;
    while(acc>=1){ step(); acc-=1; plotAcc+=DT;
      if(plotAcc>=2){ plotAcc=0;
        const waiting=Object.values(servers).reduce((a,s)=>a+s.queue.length,0);
        trace.push([lastCycle||0, waiting, validated/10]); } }
    draw(); raf=requestAnimationFrame(frame);
  }

  return {
    reset,
    start(){ if(running) return; running=true; lastTs=performance.now(); raf=requestAnimationFrame(frame); },
    stop(){ running=false; if(raf) cancelAnimationFrame(raf); raf=null; },
    toggle(){ running?this.stop():this.start(); return running; },
    isRunning(){ return running; },
    setSpeed(v){ speed=v; },
    redraw(){ draw(); trace.draw(); },
    stats(){ return {t, completed, validated, cycle:lastCycle}; }
  };
}
