/* =====================================================================
   charts.js — small SVG chart helpers, written by hand so the page has
   no external dependency and works from a file:// path or GitHub Pages
   without a network connection.
   ===================================================================== */
const C = {
  brand:"#A8546F", brandMid:"#C07D93", brandDeep:"#8B3F5B",
  teal:"#3F7F80", sand:"#C09A5E", slate:"#5E6B7A", ok:"#4E8A6B", bad:"#B35A5A",
  ink:"#2B2630", ink3:"#8A8290", line:"#ECE5E7", line2:"#F5F0F1"
};
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const fmt = (n,d=0) => Number(n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const fmtShort = n => {
  const a = Math.abs(n);
  if(a>=1e9) return (n/1e9).toFixed(1)+"bn";
  if(a>=1e6) return (n/1e6).toFixed(1)+"mn";
  if(a>=1e3) return (n/1e3).toFixed(a>=1e4?0:1)+"k";
  return fmt(n, a<10?1:0);
};

function niceTicks(lo,hi,n){
  const span=hi-lo; if(span<=0) return [lo];
  const raw=span/n, mag=Math.pow(10,Math.floor(Math.log10(raw)));
  const norm=raw/mag; const step=(norm<=1?1:norm<=2?2:norm<=2.5?2.5:norm<=5?5:10)*mag;
  const out=[]; for(let v=Math.ceil(lo/step)*step; v<=hi+1e-9; v+=step) out.push(+v.toFixed(10));
  return out.length?out:[lo,hi];
}
function svgOpen(w,h,cls){ return `<svg class="chart ${cls||''}" viewBox="0 0 ${w} ${h}" role="img">`; }

/* ---------- generic line chart ---------- */
function lineChart(opt){
  const w=opt.w||560, h=opt.h||230, m={t:14,r:opt.mr??14,b:28,l:opt.ml??44};
  const iw=w-m.l-m.r, ih=h-m.t-m.b;
  const xs=opt.series.flatMap(s=>s.points.map(p=>p[0]));
  const ys=opt.series.flatMap(s=>s.points.map(p=>p[1]));
  const x0=opt.x0??Math.min(...xs), x1=opt.x1??Math.max(...xs);
  const log=!!opt.log;
  let y0=opt.y0??(log?Math.min(...ys):0), y1=opt.y1??Math.max(...ys)*1.06;
  const sx=v=>m.l+(v-x0)/(x1-x0||1)*iw;
  const sy=v=>{ if(log){const a=Math.log10(Math.max(v,y0)),b=Math.log10(y0),c=Math.log10(y1);
      return m.t+ih-(a-b)/(c-b)*ih;} return m.t+ih-(v-y0)/(y1-y0||1)*ih; };
  let s=svgOpen(w,h);
  const yt = opt.yTicks || (log
    ? Array.from({length:Math.floor(Math.log10(y1)-Math.log10(y0))+1},(_,i)=>y0*Math.pow(10,i))
    : niceTicks(y0,y1,4));
  yt.forEach(t=>{ s+=`<line class="gridline" x1="${m.l}" y1="${sy(t).toFixed(1)}" x2="${w-m.r}" y2="${sy(t).toFixed(1)}"/>`
    +`<text x="${m.l-7}" y="${(sy(t)+3).toFixed(1)}" text-anchor="end" style="font-size:9.6px;fill:${C.ink3}">${opt.yFmt?opt.yFmt(t):fmtShort(t)}</text>`; });
  (opt.xTicks||[x0,(x0+x1)/2,x1]).forEach(t=>{
    s+=`<text x="${sx(t).toFixed(1)}" y="${h-9}" text-anchor="middle" style="font-size:9.6px;fill:${C.ink3}">${opt.xFmt?opt.xFmt(t):Math.round(t)}</text>`; });
  s+=`<line x1="${m.l}" y1="${m.t+ih}" x2="${w-m.r}" y2="${m.t+ih}" stroke="${C.line}"/>`;
  for(const ser of opt.series){
    const d=ser.points.map((p,i)=>`${i?'L':'M'}${sx(p[0]).toFixed(1)} ${sy(p[1]).toFixed(1)}`).join(" ");
    if(ser.area){
      const a=d+`L${sx(ser.points.at(-1)[0]).toFixed(1)} ${sy(y0).toFixed(1)}L${sx(ser.points[0][0]).toFixed(1)} ${sy(y0).toFixed(1)}Z`;
      s+=`<path d="${a}" fill="${ser.color}" opacity=".10"/>`;
    }
    s+=`<path d="${d}" fill="none" stroke="${ser.color}" stroke-width="${ser.w||2}" stroke-linejoin="round" stroke-linecap="round"${ser.dash?` stroke-dasharray="${ser.dash}"`:''}/>`;
    if(ser.dots) ser.points.forEach(p=>{ s+=`<circle cx="${sx(p[0]).toFixed(1)}" cy="${sy(p[1]).toFixed(1)}" r="${ser.r||2.6}" fill="#fff" stroke="${ser.color}" stroke-width="1.6"/>`; });
    if(ser.label){ const lp=ser.labelAt||ser.points.at(-1);
      s+=`<text class="serieslabel" x="${(sx(lp[0])+(ser.lx??6)).toFixed(1)}" y="${(sy(lp[1])+(ser.ly??-6)).toFixed(1)}" fill="${ser.color}" text-anchor="${ser.anchor||'start'}">${esc(ser.label)}</text>`; }
  }
  (opt.marks||[]).forEach(mk=>{
    s+=`<line x1="${sx(mk.x).toFixed(1)}" y1="${m.t}" x2="${sx(mk.x).toFixed(1)}" y2="${m.t+ih}" stroke="${C.ink3}" stroke-width="1" stroke-dasharray="2 3" opacity=".6"/>`
      +`<text x="${(sx(mk.x)+4).toFixed(1)}" y="${m.t+10}" style="font-size:9.4px;fill:${C.ink3}">${esc(mk.label)}</text>`;
  });
  return s+"</svg>";
}

/* ---------- stacked columns ---------- */
function stackChart(opt){
  const w=opt.w||560,h=opt.h||230,m={t:14,r:12,b:28,l:44};
  const iw=w-m.l-m.r, ih=h-m.t-m.b, n=opt.labels.length;
  const totals=opt.labels.map((_,i)=>opt.series.reduce((a,s)=>a+s.values[i],0));
  const y1=opt.y1||Math.max(...totals)*1.06;
  const bw=Math.min(opt.maxBar||24, iw/n*0.78), gap=iw/n;
  const sy=v=>m.t+ih-v/y1*ih;
  let s=svgOpen(w,h);
  Array.from({length:5},(_,i)=>y1*i/4).forEach(t=>{
    s+=`<line class="gridline" x1="${m.l}" y1="${sy(t).toFixed(1)}" x2="${w-m.r}" y2="${sy(t).toFixed(1)}"/>`
      +`<text x="${m.l-7}" y="${(sy(t)+3).toFixed(1)}" text-anchor="end" style="font-size:9.6px;fill:${C.ink3}">${fmtShort(t)}</text>`;});
  opt.labels.forEach((lab,i)=>{
    const cx=m.l+gap*i+gap/2; let acc=0;
    opt.series.forEach(ser=>{
      const v=ser.values[i]; if(!v) {acc+=v; return;}
      const y=sy(acc+v), hh=sy(acc)-sy(acc+v);
      s+=`<rect x="${(cx-bw/2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(hh,0.4).toFixed(1)}" fill="${ser.color}" rx="1.5"><title>${esc(lab)} · ${esc(ser.name)}: ${fmt(v)}</title></rect>`;
      acc+=v;
    });
    if(!opt.sparseX || i%opt.sparseX===0 || i===n-1)
      s+=`<text x="${cx.toFixed(1)}" y="${h-9}" text-anchor="middle" style="font-size:9.4px;fill:${C.ink3}">${esc(lab)}</text>`;
  });
  s+=`<line x1="${m.l}" y1="${m.t+ih}" x2="${w-m.r}" y2="${m.t+ih}" stroke="${C.line}"/>`;
  return s+"</svg>";
}

/* ---------- horizontal bars, optionally with a split share ---------- */
function barChart(opt){
  const rows=opt.rows, w=opt.w||560, rh=opt.rh||24, lw=opt.lw||190;
  const h=rows.length*rh+16;
  const max=opt.max||Math.max(...rows.map(r=>r.v))*1.02;
  const iw=w-lw-58;
  let s=svgOpen(w,h);
  rows.forEach((r,i)=>{
    const y=i*rh+6, bw=r.v/max*iw;
    s+=`<text x="0" y="${y+rh/2+1}" dominant-baseline="middle" style="font-size:11px;fill:${C.ink}">${esc(r.label)}</text>`;
    s+=`<rect x="${lw}" y="${y+3}" width="${Math.max(bw,1).toFixed(1)}" height="${rh-10}" rx="2.5" fill="${r.color||C.brandMid}" opacity="${r.op||0.9}"><title>${esc(r.label)}: ${esc(r.title||fmt(r.v,1))}</title></rect>`;
    if(r.split!=null){
      const sw=bw*r.split;
      s+=`<rect x="${lw}" y="${y+3}" width="${Math.max(sw,0.6).toFixed(1)}" height="${rh-10}" rx="2.5" fill="${r.splitColor||C.brandDeep}"><title>${esc(r.splitTitle||'')}</title></rect>`;
    }
    s+=`<text x="${(lw+Math.max(bw,1)+6).toFixed(1)}" y="${y+rh/2+1}" dominant-baseline="middle" style="font-size:10.4px;fill:${C.ink3}">${esc(r.right!=null?r.right:fmtShort(r.v))}</text>`;
  });
  return s+"</svg>";
}

/* ---------- utilisation gauge: shows the queueing non-linearity ---------- */
function gauge(rho, label, sub){
  const w=240,h=96, cx=w/2, cy=78, R=60;
  const ang=Math.PI*(1-Math.min(rho,1));
  const col = rho>0.9?C.bad : rho>0.75?C.sand : C.ok;
  const pt=a=>[cx+R*Math.cos(a), cy-R*Math.sin(a)];
  const arc=(a0,a1,r,color,wd)=>{
    const [x0,y0]=[cx+r*Math.cos(a0),cy-r*Math.sin(a0)], [x1,y1]=[cx+r*Math.cos(a1),cy-r*Math.sin(a1)];
    return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 ${a1<a0?1:0} ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${wd}" stroke-linecap="round"/>`;
  };
  let s=svgOpen(w,h);
  s+=arc(Math.PI,0,R,C.line,9);
  s+=arc(Math.PI,ang,R,col,9);
  const [px,py]=pt(ang);
  s+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="#fff" stroke="${col}" stroke-width="2.4"/>`;
  s+=`<text x="${cx}" y="${cy-14}" text-anchor="middle" style="font-family:var(--serif);font-size:19px;fill:${C.ink}">${(rho*100).toFixed(0)}%</text>`;
  s+=`<text x="${cx}" y="${cy+2}" text-anchor="middle" style="font-size:10px;fill:${C.ink3}">${esc(label)}</text>`;
  if(sub) s+=`<text x="${cx}" y="${cy+16}" text-anchor="middle" style="font-size:10px;fill:${col};font-weight:650">${esc(sub)}</text>`;
  return s+"</svg>";
}

/* ---------- the DBTL loop, drawn with the current stage lengths ---------- */
function loopDiagram(out){
  const w=460,h=300,cx=230,cy=150,R=98;
  const st=out.stages, tot=out.T;
  const cols={design:"#7E93A8",build:C.brandMid,test:C.sand,learn:C.teal};
  let s=svgOpen(w,h);
  let a0=-Math.PI/2;
  st.forEach(sg=>{
    const frac=sg.days/tot, a1=a0+frac*Math.PI*2;
    const lx=cx+R*Math.cos(a0), ly=cy+R*Math.sin(a0);
    const ex=cx+R*Math.cos(a1), ey=cy+R*Math.sin(a1);
    const big=(a1-a0)>Math.PI?1:0;
    s+=`<path d="M${lx.toFixed(1)} ${ly.toFixed(1)} A${R} ${R} 0 ${big} 1 ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${cols[sg.k]}" stroke-width="15" stroke-linecap="butt" opacity=".92"><title>${sg.name}: ${sg.days.toFixed(1)} days</title></path>`;
    const am=(a0+a1)/2, tx=cx+(R+30)*Math.cos(am), ty=cy+(R+30)*Math.sin(am);
    s+=`<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" style="font-size:11px;font-weight:650;fill:${cols[sg.k]}">${sg.name}</text>`
      +`<text x="${tx.toFixed(1)}" y="${(ty+12).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" style="font-size:10px;fill:${C.ink3}">${sg.days.toFixed(0)} d</text>`;
    a0=a1;
  });
  s+=`<text x="${cx}" y="${cy-8}" text-anchor="middle" style="font-family:var(--serif);font-size:25px;fill:${C.ink}">${out.T.toFixed(0)}</text>`
    +`<text x="${cx}" y="${cy+9}" text-anchor="middle" style="font-size:10.5px;fill:${C.ink3}">days per cycle</text>`
    +`<text x="${cx}" y="${cy+26}" text-anchor="middle" style="font-size:10.5px;fill:${C.brandDeep};font-weight:650">${out.cycles.toFixed(1)} cycles a year</text>`;
  return s+"</svg>";
}

/* ---------- donut for shares ---------- */
function donut(parts, label, w=180){
  const h=w, cx=w/2, cy=w/2, R=w*0.36, th=w*0.13;
  const tot=parts.reduce((a,p)=>a+p.v,0)||1;
  let s=svgOpen(w,h), a0=-Math.PI/2;
  parts.forEach(p=>{
    const a1=a0+p.v/tot*Math.PI*2, big=(a1-a0)>Math.PI?1:0;
    const x0=cx+R*Math.cos(a0),y0=cy+R*Math.sin(a0),x1=cx+R*Math.cos(a1),y1=cy+R*Math.sin(a1);
    s+=`<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 ${big} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${p.color}" stroke-width="${th}"><title>${esc(p.name)}: ${(p.v/tot*100).toFixed(1)}%</title></path>`;
    a0=a1;
  });
  if(label){ s+=`<text x="${cx}" y="${cy-2}" text-anchor="middle" style="font-family:var(--serif);font-size:${w*0.14}px;fill:${C.ink}">${esc(label.big)}</text>`
    +`<text x="${cx}" y="${cy+13}" text-anchor="middle" style="font-size:9.8px;fill:${C.ink3}">${esc(label.small)}</text>`; }
  return s+"</svg>";
}

/* ---------- simple scrolling plot used by the simulation ---------- */
function makeTrace(canvas, opts){
  const o = Object.assign({max:60, colors:[C.brand,C.teal,C.sand], labels:[], yMax:null}, opts);
  const data = o.labels.map(()=>[]);
  return {
    push(vals){ vals.forEach((v,i)=>{ data[i].push(v); if(data[i].length>o.max) data[i].shift(); }); this.draw(); },
    reset(){ data.forEach(d=>d.length=0); this.draw(); },
    draw(){
      const dpr=window.devicePixelRatio||1, W=canvas.clientWidth, H=canvas.clientHeight||110;
      if(canvas.width!==W*dpr||canvas.height!==H*dpr){canvas.width=W*dpr;canvas.height=H*dpr;}
      const g=canvas.getContext("2d"); g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,W,H);
      const pad={t:8,r:6,b:14,l:30};
      const all=data.flat(); const mx=o.yMax||Math.max(4,...all)*1.15;
      g.strokeStyle=C.line2; g.lineWidth=1; g.font="9px system-ui"; g.fillStyle=C.ink3;
      for(let i=0;i<=3;i++){ const y=pad.t+(H-pad.t-pad.b)*i/3;
        g.beginPath();g.moveTo(pad.l,y);g.lineTo(W-pad.r,y);g.stroke();
        const tv=mx*(1-i/3);
        g.fillText(tv>=10?String(Math.round(tv)):tv.toFixed(tv>=1?1:2), 2, y+3); }
      data.forEach((d,i)=>{
        if(d.length<2) return;
        g.strokeStyle=o.colors[i%o.colors.length]; g.lineWidth=1.7; g.beginPath();
        d.forEach((v,j)=>{ const x=pad.l+(W-pad.l-pad.r)*(j/(o.max-1)); const y=pad.t+(H-pad.t-pad.b)*(1-v/mx);
          j?g.lineTo(x,y):g.moveTo(x,y); });
        g.stroke();
      });
      let lx=pad.l+2;
      o.labels.forEach((lab,i)=>{ g.fillStyle=o.colors[i%o.colors.length]; g.font="600 9.5px system-ui";
        g.fillText(lab, lx, H-3); lx+=g.measureText(lab).width+12; });
    }
  };
}
