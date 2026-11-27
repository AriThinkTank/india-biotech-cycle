/* =====================================================================
   app.js — wiring. Builds the tabs, renders the content, keeps the
   model, the simulation and every chart in step with the controls.
   ===================================================================== */
"use strict";

/* ---------------- state ---------------- */
const P = {};                                     // live parameter values
Object.keys(PARAMS).forEach(k => P[k] = PARAMS[k].v);
const ST = { tier:1, offshoreBlocked:false };
const RQ = { target2047:REQ.target2047.v, novelShare:REQ.novelShare.v,
             revPerLine:REQ.revPerLine.v, commercialRate:REQ.commercialRate.v,
             years:REQ.years.v };
let LEARN_RATE = 0.15;
let OUT = null, REQOUT = null, SIM = null;

const $  = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const el = (t,c,h) => { const e=document.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e; };
const srcLink = key => { const s=SRC[key]; return s ? `<a href="${s.u}" target="_blank" rel="noopener">${esc(s.t.split("(")[0].trim())}</a>` : ""; };
const srcShort = key => { const s=SRC[key]; if(!s) return "";
  const n = s.s || s.t.split(",")[0].split("(")[0].trim();
  return `<a href="${s.u}" target="_blank" rel="noopener">${esc(n)}</a>`; };
const pct = (v,d=0) => (v*100).toFixed(d)+"%";
const days = v => v.toFixed(v<10?1:0)+" d";
const usd = v => "$"+fmt(v,0);

/* ---------------- tabs ---------------- */
const TABS = [
  {id:"start",   label:"Start here",        blurb:"What the tools are and why they matter to an economy."},
  {id:"write",   label:"Writing biology",   blurb:"Synthetic biology: assembly, editing, directed evolution."},
  {id:"read",    label:"Reading biology",   blurb:"Sequencing, omics and the three ways of finding a shape."},
  {id:"compute", label:"Computing biology", blurb:"Structure prediction, protein design, life-science models."},
  {id:"cycle",   label:"The loop",          blurb:"How the three groups join up, with a live simulation."},
  {id:"lab",     label:"Model lab",         blurb:"Set the conditions and watch the cycle respond."},
  {id:"derive",  label:"How it was built",  blurb:"The model line by line, with every coefficient explained."},
  {id:"econ",    label:"Economics",         blurb:"Targets worked backwards, costs, learning curves."},
  {id:"geo",     label:"Geopolitics",       blurb:"Trade data, export controls, and a shock run through the model."},
  {id:"path",    label:"Pathways",          blurb:"What the settings add up to, and what follows."},
  {id:"src",     label:"Sources",           blurb:"Every figure with its link, plus a glossary."}
];
let active = "start";
function buildTabs(){
  const n = $("#tabs");
  TABS.forEach((t,i)=>{
    const b = el("button",null,`<span class="num">${i+1}</span>${esc(t.label)}`);
    b.setAttribute("role","tab"); b.dataset.id=t.id;
    b.onclick = ()=>show(t.id);
    n.appendChild(b);
  });
}
function show(id){
  active=id;
  $$("#tabs button").forEach(b=>b.setAttribute("aria-selected", String(b.dataset.id===id)));
  $$(".panel").forEach(p=>p.classList.toggle("on", p.id==="p-"+id));
  window.scrollTo({top:0,behavior:"instant"});
  if(id==="cycle" && SIM) SIM.redraw();
  if(location.hash.slice(1)!==id) history.replaceState(null,"","#"+id);
  renderAll();
}

/* =====================================================================
   STATIC CONTENT
   ===================================================================== */
const FIVE = [
  ["Cells","Every living thing is made of cells. A bacterium is one cell; a human body has about 37 trillion. Each cell carries a full set of instructions for making and running itself."],
  ["DNA","Those instructions are written in DNA, a long molecule made of four chemical units written as the letters A, C, G and T. The order of the letters is the information. A human genome is about 3.1 billion letters long. A bacterium's is a few million."],
  ["Genes and proteins","A gene is a stretch of DNA holding the recipe for one protein. The cell copies the gene into RNA, then reads the RNA to string together amino acids, of which there are 20 kinds. The chain folds into a precise shape, and the shape decides what the protein does."],
  ["Metabolites","Proteins make and break down thousands of small molecules: sugars, fats, vitamins, drug-like compounds. Those are metabolites."],
  ["Why an economy depends on this","Almost every bioeconomy product works through these four kinds of molecule, so the tools that read, write and model them are the sector's basic equipment."]
];
function renderFive(){
  const box = $("#fiveFacts"); if(box.dataset.done) return; box.dataset.done=1;
  FIVE.forEach((f,i)=>{
    const d = el("div","step");
    d.innerHTML = `<div class="sh">Fact ${i+1}</div><h3>${esc(f[0])}</h3><p style="font-size:13.2px;color:var(--ink2);margin:0">${esc(f[1])}</p>`;
    box.appendChild(d);
  });
}
function renderTabGuide(){
  const box=$("#tabGuide"); if(box.dataset.done) return; box.dataset.done=1;
  TABS.slice(1).forEach((t,i)=>{
    const d=el("div","kv");
    d.innerHTML=`<span class="k"><b>${i+2}. ${esc(t.label)}</b><br><span class="tiny">${esc(t.blurb)}</span></span>`;
    d.style.cursor="pointer"; d.onclick=()=>show(t.id);
    box.appendChild(d);
  });
}
const SUMMARY = [
  ["Synthetic biology",
   "DNA synthesis and assembly; CRISPR and base or prime editing; directed evolution with high-throughput screening",
   "21 shared bio-enabler facilities announced; six biofoundries in the national network; SDN-1 and SDN-2 plant edits exempted from GMO rules; two genome-edited rice varieties released",
   "DNA and enzymes imported; small biofoundry capacity; screening instruments imported"],
  ["Sequencing and omics",
   "Short-read and long-read sequencers; LC-MS for proteomics and metabolomics",
   "GenomeIndia, 10,074 genomes and 136 million catalogued variants; the Indian Biological Data Centre; experience from the INSACOG network",
   "Datasets small and unlinked to health records; instruments imported; some now under export controls"],
  ["Structural biology",
   "X-ray crystallography; cryo-electron microscopy; NMR",
   "About seven national cryo-EM facilities; a protein crystallography beamline on the Indus-2 synchrotron",
   "Few instruments; no national booking system for firms"],
  ["Computational biology",
   "Structure prediction; design tools; broad life-science models",
   "38,231 subsidised GPUs at ₹65 an hour; 15 Bio-AI hubs recommended for support",
   "Indian training data; wet-lab capacity to test designs; eligibility for frontier models"]
];
function renderSummary(){
  const t=$("#summaryTable"); if(t.dataset.done) return; t.dataset.done=1;
  t.innerHTML = "<thead><tr><th>Group</th><th>Main tools</th><th>What India has</th><th>Main gap</th></tr></thead><tbody>"+
    SUMMARY.map(r=>`<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td style="color:var(--brand-deep)">${esc(r[3])}</td></tr>`).join("")+
    "</tbody>";
}

/* ---------- DNA to protein stepper ---------- */
const CODON_TABLE = {ATG:"Met",GCT:"Ala",GCA:"Ala",AAA:"Lys",GAT:"Asp",TTT:"Phe",
  CGT:"Arg",GGC:"Gly",TCA:"Ser",CAC:"His",CTG:"Leu",TGG:"Trp",GTA:"Val",TAA:"stop"};
// the single-letter codes biologists use; the first letter of the three-letter
// name is not the same thing (Lys is K, not L)
const AA1 = {Met:"M",Ala:"A",Lys:"K",Asp:"D",Phe:"F",Arg:"R",Gly:"G",Ser:"S",
  His:"H",Leu:"L",Trp:"W",Val:"V"};
const DEMO_DNA = "ATGGCTAAAGATTTTCGTGGCTCACACCTGTGGGTATAA";
const DNA_STEPS = [
  {l:"The DNA", t:`<p><b>Step one. A stretch of DNA.</b> Below is a short gene, 39 letters long. A real human gene runs to thousands of letters, and the genome to 3.1 billion. The colours mark the four chemical units: A, C, G and T.</p><p>The order of these letters is the whole of the information. Nothing else about the molecule carries meaning.</p>`},
  {l:"Read in threes", t:`<p><b>Step two. The cell reads it three letters at a time.</b> Each group of three is a codon, and each codon names one amino acid. ATG at the start means "begin here" and also names the amino acid methionine. TAA at the end means "stop".</p><p>This is why an insertion or deletion of one or two letters is so damaging: it shifts every codon after it, and the rest of the gene reads as nonsense. It is also why genome editing that deliberately makes a small insertion or deletion is a reliable way to switch a gene off.</p>`},
  {l:"Amino acids", t:`<p><b>Step three. Each codon becomes an amino acid.</b> There are 20 kinds, and the cell strings them together in the order the codons give. The chain here is 12 amino acids long.</p><p>Proteins in a cell run from a few dozen amino acids to several thousand. Insulin is 51. The protein that cuts DNA in CRISPR editing is about 1,370.</p>`},
  {l:"Folding", t:`<p><b>Step four. The chain folds.</b> Pushed around by water and by the attraction and repulsion between its own parts, the chain settles into one precise three-dimensional shape, usually within a fraction of a second.</p><p>That shape is what does the work. An enzyme's shape makes a pocket that holds two molecules in the right position to react. An antibody's shape grips a virus. Predicting the shape from the sequence was an open problem for fifty years, and solving it is what the computing tab is about.</p>`}
];
let dnaStep = 0;
function renderDna(){
  const strip=$("#dnaStrip"); if(!strip) return;
  strip.innerHTML = DEMO_DNA.split("").map(b=>`<span class="base b${b}">${b}</span>`).join("");
  const codons = DEMO_DNA.match(/.{1,3}/g);
  $("#cbStage2").innerHTML = dnaStep>=1
    ? `<div class="tiny" style="margin-bottom:4px">Grouped into codons</div>`+
      codons.map(c=>`<span class="codonbox"><span class="cd">${c}</span>${dnaStep>=2?`<span class="aa">${CODON_TABLE[c]||"?"}</span>`:""}</span>`).join("")
    : "";
  $("#cbStage3").innerHTML = dnaStep>=2
    ? `<div class="tiny" style="margin-bottom:4px">The amino-acid chain, in order</div><div class="chain">`+
      codons.filter(c=>CODON_TABLE[c]&&CODON_TABLE[c]!=="stop")
        .map((c,i)=>`<span class="aa-bead" title="${CODON_TABLE[c]}" style="background:${["#A8546F","#3F7F80","#C09A5E","#5E6B7A"][i%4]}">${AA1[CODON_TABLE[c]]||"?"}</span>`).join("")+`</div>`
      +`<div class="tiny" style="margin-top:5px">The single letters are the standard one-letter codes. Hover for the full name.</div>`
    : "";
  $("#cbStage4").innerHTML = dnaStep>=3 ? foldSvg() : "";
  $("#dnaExplain").innerHTML = DNA_STEPS[dnaStep].t;
  $("#dnaLabel").textContent = `Step ${dnaStep+1} of 4 — ${DNA_STEPS[dnaStep].l}`;
  $("#dnaDots").innerHTML = DNA_STEPS.map((_,i)=>`<i class="${i<=dnaStep?"on":""}"></i>`).join("");
  $("#dnaPrev").disabled = dnaStep===0;
  $("#dnaNext").textContent = dnaStep===3 ? "Start again" : "Next step";
}
function foldSvg(){
  const pts=[[20,60],[42,30],[72,24],[96,46],[112,76],[96,104],[64,112],[38,98],[28,74],[50,62],[78,66],[92,88]];
  let d=pts.map((p,i)=>`${i?"L":"M"}${p[0]} ${p[1]}`).join(" ");
  return `<div class="tiny" style="margin-bottom:4px">Folded into a shape (drawn schematically)</div>
  <svg viewBox="0 0 150 130" class="chart" style="max-width:190px">
    <path d="${d}" fill="none" stroke="#C07D93" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" opacity=".35"/>
    <path d="${d}" fill="none" stroke="#A8546F" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
    ${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="#fff" stroke="${["#A8546F","#3F7F80","#C09A5E","#5E6B7A"][i%4]}" stroke-width="1.8"/>`).join("")}
    <circle cx="70" cy="70" r="13" fill="none" stroke="#3F7F80" stroke-width="1.2" stroke-dasharray="3 3"/>
    <text x="70" y="73" text-anchor="middle" style="font-size:7.5px;fill:#3F7F80">pocket</text>
  </svg>`;
}

/* ---------- assembly methods ---------- */
const ASSEMBLY = [
  {n:"Cut and paste with restriction enzymes",d:"The oldest route. Restriction enzymes cut DNA at specific short sequences, and an enzyme called ligase glues the ends together.",
   w:"Few pieces at a time, and the sequence has to contain the right cutting sites.",t:"Slowest"},
  {n:"Golden Gate assembly",d:"Uses a restriction enzyme that cuts just outside its own recognition site, so many pieces can be joined in one tube in a fixed order, and no cutting site is left behind in the product.",
   w:"Many pieces in one reaction, with the order controlled.",t:"Fast"},
  {n:"Gibson assembly",d:"The ends of neighbouring pieces are made to overlap, and a mixture of three enzymes stitches them together with no cutting sites needed anywhere.",
   w:"Joining pieces whose sequence cannot be changed to add cutting sites.",t:"Fast"}
];
function renderAssembly(){
  const box=$("#assemblyCards"); if(box.dataset.done) return; box.dataset.done=1;
  ASSEMBLY.forEach(a=>{
    box.appendChild(el("div","card",`<div class="pillrow" style="margin-bottom:6px"><span class="pill ${a.t==="Slowest"?"n":"g"}">${esc(a.t)}</span></div>
      <h4 style="margin-bottom:5px">${esc(a.n)}</h4>
      <p style="font-size:12.6px;color:var(--ink2);margin-bottom:6px">${esc(a.d)}</p>
      <div class="tiny"><b>Best for:</b> ${esc(a.w)}</div>`));
  });
}

/* ---------- SDN classes ---------- */
const SDN = [
  {k:"SDN-1",h:"A cut, repaired by the cell",b:"The tool cuts the DNA and the cell repairs the break on its own, usually leaving a small deletion or insertion that switches the gene off. No foreign DNA remains.",
   r:"Exempted from India's rules for genetically modified organisms in 2022.",ex:"The two genome-edited rice varieties ICAR announced in 2025: DRR Dhan 100 (Kamala), with more grains per panicle, and Pusa DST Rice 1, which tolerates drought and salt. Both were made with site-directed nuclease edits that leave no foreign DNA behind."},
  {k:"SDN-2",h:"A cut plus a short template",b:"A short repair template is supplied along with the cut, so the cell copies in a specific small change rather than repairing at random. No foreign DNA remains in the product.",
   r:"Exempted from India's GMO rules in 2022, on the same basis as SDN-1.",ex:"Changing a single amino acid in a plant enzyme to alter how a crop responds to a herbicide or to salt."},
  {k:"SDN-3",h:"A longer piece inserted",b:"A longer piece of DNA, often a whole gene from another organism, is inserted at the cut site. Foreign DNA remains in the product.",
   r:"Treated as genetic modification and regulated as such.",ex:"Bt cotton, approved in India in 2002, which carries a gene from a soil bacterium that makes a protein toxic to bollworms."}
];
let sdnPick=0;
function renderSdn(){
  const seg=$("#sdnSeg");
  if(!seg.dataset.done){ seg.dataset.done=1;
    SDN.forEach((s,i)=>{ const b=el("button",null,s.k); b.onclick=()=>{sdnPick=i;renderSdn();}; seg.appendChild(b); }); }
  $$("#sdnSeg button").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===sdnPick)));
  const s=SDN[sdnPick];
  $("#sdnOut").innerHTML = `<div class="card" style="box-shadow:none">
    <h4 style="margin-bottom:5px">${esc(s.h)}</h4>
    <p style="font-size:12.8px;color:var(--ink2)">${esc(s.b)}</p>
    <div class="kv"><span class="k">How India regulates it</span></div>
    <p style="font-size:12.6px;margin:5px 0 8px">${esc(s.r)}</p>
    <div class="kv"><span class="k">Example</span></div>
    <p style="font-size:12.6px;margin:5px 0 0">${esc(s.ex)}</p></div>`;
}

/* ---------- directed evolution ---------- */
function renderDirected(){
  const lib=Math.pow(10,+$("#deLib").value), scr=Math.pow(10,+$("#deScreen").value), rounds=+$("#deRounds").value;
  const tested=Math.min(lib,scr), coverage=tested/lib;
  // improvement per round: a selection response that saturates as rounds accumulate
  const perRound = 1 + 0.55*Math.pow(Math.log10(tested)/6, 0.8);
  const total = Math.pow(perRound, rounds) * (0.55+0.45*coverage);
  $("#deLibOut").textContent = fmtShort(lib)+" variants";
  $("#deScreenOut").textContent = fmtShort(scr)+" testable";
  $("#deRoundsOut").textContent = rounds+" rounds";
  const pts=[]; for(let i=0;i<=rounds;i++) pts.push([i, Math.pow(perRound,i)*(0.55+0.45*coverage)]);
  $("#deChart").innerHTML = lineChart({w:420,h:190,series:[{points:pts,color:C.brand,area:true,dots:true,label:"improvement",anchor:"end",lx:-6,ly:-9}],
    y0:0,y1:Math.max(2,total*1.15),xTicks:Array.from({length:rounds+1},(_,i)=>i),
    xFmt:v=>v, yFmt:v=>v.toFixed(1)+"×", ml:40});
  $("#deOut").innerHTML = `<div class="bigline">After ${rounds} rounds the protein is about <b>${total.toFixed(1)} times</b> better at the chosen task.</div>
    <div style="margin-top:9px">
      <div class="kv"><span class="k">Variants made each round</span><span class="v">${fmtShort(lib)}</span></div>
      <div class="kv"><span class="k">Variants actually tested</span><span class="v">${fmtShort(tested)}</span></div>
      <div class="kv"><span class="k">Share of the library seen</span><span class="v">${coverage<0.001?"<0.1%":pct(coverage,1)}</span></div>
    </div>
    <div class="tiny" style="margin-top:9px">${coverage<0.05
      ? "Screening is the constraint here, not variation. Making more variants than can be tested adds nothing, which is why high-throughput screening instruments decide how useful a library is."
      : "Most of the library is being seen, so the limit is now the variation being made rather than the ability to test it."}</div>
    <div class="tiny" style="margin-top:6px"><b>About this curve:</b> each round multiplies performance by a factor that grows slowly with the number of variants tested, and the whole is scaled by how much of the library was seen. The shape is taken from how selection responses behave in practice; it is illustrative and carries no fitted coefficients.</div>`;
}

/* ---------- reading tab: omics and structures ---------- */
const OMICS = [
  {k:"Genomics",m:"The whole genome: which variants a person carries, how populations differ, how genes relate to disease.",
   i:"Sequencers, and large computing pipelines to compare billions of letters.",
   u:"Finding drug targets, diagnosing rare disease, breeding crops.",
   india:"GenomeIndia sequenced 10,074 people from 83 population groups. The variant database published in 2026 lists 136 million variants, 44 million of which appear in no other database."},
  {k:"Transcriptomics",m:"All the RNA in a sample, which shows which genes are switched on and how strongly.",
   i:"Sequencers, with sample preparation that can work down to a single cell.",
   u:"Seeing which genes a tumour is using; checking whether an engineered cell is doing what was intended.",
   india:"Runs on the same sequencers, so it shares the same instrument constraint."},
  {k:"Proteomics",m:"The proteins present in a sample. Since proteins do most of the work, this often says more about what a cell is doing than its DNA does.",
   i:"Mass spectrometry, usually with a liquid chromatograph in front of it, together called LC-MS.",
   u:"Finding markers for diagnosis; confirming that an engineered organism actually makes the protein.",
   india:"High-end proteomics mass spectrometers are among the instruments the United States placed under tighter export controls in January 2025."},
  {k:"Metabolomics",m:"The small molecules: sugars, fats, vitamins, drug-like compounds.",
   i:"Mass spectrometry and NMR.",
   u:"Seeing how a drug is broken down in the body; measuring how much product an engineered microbe makes from sugar.",
   india:"Shares instruments with proteomics and with structural NMR, so the three compete for the same machines."}
];
let omicsPick=2;
function renderOmics(){
  const seg=$("#omicsSeg");
  if(!seg.dataset.done){ seg.dataset.done=1;
    OMICS.forEach((o,i)=>{ const b=el("button",null,o.k); b.onclick=()=>{omicsPick=i;renderOmics();}; seg.appendChild(b); }); }
  $$("#omicsSeg button").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===omicsPick)));
  const o=OMICS[omicsPick];
  $("#omicsOut").innerHTML=`<div class="card" style="box-shadow:none">
    <h4 style="margin-bottom:6px">What it measures</h4><p style="font-size:12.8px;color:var(--ink2)">${esc(o.m)}</p>
    <div class="kv"><span class="k">Instrument</span><span class="v" style="font-family:var(--sans);text-align:right;max-width:60%">${esc(o.i)}</span></div>
    <div class="kv"><span class="k">Used for</span><span class="v" style="font-family:var(--sans);text-align:right;max-width:60%">${esc(o.u)}</span></div>
    <p style="font-size:12.5px;margin-top:9px;color:var(--brand-deep)"><b>India:</b> ${esc(o.india)}</p></div>`;
  $("#omicsDiagram").innerHTML = omicsLayers(omicsPick);
}
function omicsLayers(pick){
  const rows=[["DNA","Genomics","#5E6B7A"],["RNA","Transcriptomics","#3F7F80"],["Proteins","Proteomics","#A8546F"],["Metabolites","Metabolomics","#C09A5E"]];
  let s=svgOpen(320,230);
  rows.forEach((r,i)=>{
    const y=18+i*52, on=i===pick;
    s+=`<rect x="8" y="${y}" width="304" height="40" rx="9" fill="${on?r[2]:"#fff"}" opacity="${on?0.12:1}" stroke="${on?r[2]:"#ECE5E7"}" stroke-width="${on?2:1}"/>`
      +`<text x="22" y="${y+17}" style="font-size:11.5px;font-weight:650;fill:${r[2]}">${r[0]}</text>`
      +`<text x="22" y="${y+31}" style="font-size:10px;fill:#8A8290">measured by ${r[1].toLowerCase()}</text>`;
    if(i<3) s+=`<path d="M160 ${y+40} L160 ${y+50}" stroke="#B4ADB8" stroke-width="1.4"/><path d="M156 ${y+46} L160 ${y+51} L164 ${y+46}" fill="none" stroke="#B4ADB8" stroke-width="1.4"/>`;
  });
  return s+"</svg>";
}
const STRUCTM = [
  {n:"X-ray crystallography",d:"Billions of copies of a protein are persuaded to pack into an orderly crystal, then X-rays are fired at it. The scattering pattern gives the arrangement of atoms.",
   g:"The sharpest detail, when a crystal can be grown.",b:"Many proteins, especially those that sit in cell membranes, will not form good crystals.",
   i:"The Indus-2 synchrotron at Indore has a protein crystallography beamline; Indian groups also use facilities abroad.",
   note:"It gave the structure of DNA in 1953, using Rosalind Franklin's X-ray images, and most of the structures in the Protein Data Bank."},
  {n:"Cryo-electron microscopy",d:"Proteins in solution are frozen so fast that the surrounding water becomes glass-like rather than ice, and an electron microscope takes hundreds of thousands of images of individual molecules lying at different angles. Software combines them into a three-dimensional map.",
   g:"Large complexes and membrane proteins, with no crystal needed.",b:"The top machines cost several million dollars, need buildings free of vibration, and produce terabytes of data in a session.",
   i:"About seven national facilities: NCBS-inStem, IISc, RCB, IIT Bombay, IIT Kanpur, IIT Madras and the Bose Institute.",
   note:"The 2017 Nobel Prize in Chemistry. It produced 41.6% of new protein structures in 2025, against 2.4% in 2015."},
  {n:"NMR spectroscopy",d:"A protein in solution is put in a very strong magnet, and the response of atomic nuclei to radio waves reveals which atoms sit close to which.",
   g:"Small proteins, and showing how a molecule moves rather than one frozen pose.",b:"Gets harder as the protein gets bigger.",
   i:"Facilities at several national institutes, shared with chemistry and metabolomics work.",
   note:"Widely used in metabolomics and in drug chemistry as well as for structures."}
];
function renderStruct(){
  const box=$("#structCards"); if(box.dataset.done) return; box.dataset.done=1;
  STRUCTM.forEach(m=>{
    box.appendChild(el("div","card",`<h4 style="margin-bottom:6px">${esc(m.n)}</h4>
      <p style="font-size:12.5px;color:var(--ink2);margin-bottom:8px">${esc(m.d)}</p>
      <div class="kv"><span class="k">Good for</span></div><p class="tiny" style="margin:4px 0 7px">${esc(m.g)}</p>
      <div class="kv"><span class="k">Limitation</span></div><p class="tiny" style="margin:4px 0 7px">${esc(m.b)}</p>
      <div class="kv"><span class="k">In India</span></div><p class="tiny" style="margin:4px 0 7px">${esc(m.i)}</p>
      <div class="tiny" style="color:var(--brand-deep)">${esc(m.note)}</div>`));
  });
}
const DESIGNTASKS = [
  {n:"Antibodies",d:"Antibodies are Y-shaped proteins whose tips grip a specific target, and antibody drugs are the largest class of biologic medicines. Computational tools now predict their structures, suggest changes that make them bind more tightly or provoke fewer immune reactions, and design binders from scratch.",
   e:"ISB 2001, a multiple-myeloma antibody that binds three targets at once, was built on a protein-engineering platform and licensed by Ichnos Glenmark Innovation to AbbVie in 2025 for $700 million upfront.",s:"ichnos"},
  {n:"Vaccine antigens",d:"An antigen is the part of a pathogen the immune system learns to recognise. Structure-based design changes an antigen so it holds the shape that produces the best antibodies, and it also helps make antigens that cover many strains of a virus.",
   e:"The Covid-19 vaccines from Pfizer-BioNTech and Moderna used a spike protein locked into its pre-fusion shape by two amino-acid changes that came out of structural work.",s:"prefusion"},
  {n:"Enzyme stability",d:"Industrial processes often run hot, acidic, or in solvents that destroy natural enzymes. Computational tools predict which amino-acid changes make an enzyme more stable, and the predictions are then tested, often alongside directed evolution.",
   e:"A more stable enzyme lasts longer in a reactor, which is what lowers the cost of a bio-based product against its chemical equivalent. This is the shortest route from India's existing industrial volume to higher value.",s:"nobel18"}
];
function renderDesignTasks(){
  const box=$("#designTasks"); if(box.dataset.done) return; box.dataset.done=1;
  DESIGNTASKS.forEach(t=>{
    box.appendChild(el("div",null,`<h4 style="margin-bottom:6px">${esc(t.n)}</h4>
      <p style="font-size:12.5px;color:var(--ink2);margin-bottom:7px">${esc(t.d)}</p>
      <div class="callout q" style="font-size:12px">${esc(t.e)}<div class="tiny" style="margin-top:5px">${srcShort(t.s)}</div></div>`));
  });
}

/* ---------- charts on the reading and computing tabs ---------- */
function renderReadCharts(){
  $("#seqCostChart").innerHTML = lineChart({w:430,h:200,log:true,y0:300,y1:2e8,
    series:[{points:SEQCOST.points,color:C.brand,w:2.2,dots:true,r:2.2}],
    xTicks:[2001,2007,2013,2019,2022], yTicks:[1e3,1e4,1e5,1e6,1e7,1e8],
    yFmt:v=>"$"+fmtShort(v), ml:46,
    marks:[{x:2008,label:"short-read sequencing arrives"}]});
  $("#seqCostNote").innerHTML = `Log scale, so a straight line is a constant percentage fall. The drop
    between 2007 and 2010 is the arrival of machines that read hundreds of millions of fragments at once.
    Source: ${srcShort("nhgri")}. ${esc(SEQCOST.note)}`;
  $("#pdbChart").innerHTML = stackChart({w:520,h:240,labels:PDBM.years.map(String),sparseX:4,maxBar:15,
    series:[{name:"X-ray crystallography",values:PDBM.xray,color:C.slate},
            {name:"Electron microscopy",values:PDBM.em,color:C.brand},
            {name:"NMR",values:PDBM.nmr,color:C.teal},
            {name:"Other methods",values:PDBM.years.map((_,i)=>PDBM.total[i]-PDBM.xray[i]-PDBM.em[i]-PDBM.nmr[i]),color:"#D8CFD3"}]});
  $("#pdbLegend").innerHTML = [["X-ray crystallography",C.slate],["Electron microscopy",C.brand],["NMR",C.teal],["Other",["#D8CFD3"]]]
    .map(l=>`<span><i style="background:${l[1]}"></i>${l[0]}</span>`).join("")+
    `<span class="muted">2026 to 18 November · ${srcShort("pdb")}</span>`;
  const afYears=[[2021,365198],[2022,214687406],[2025,241070489]];
  const pdbCum=[]; let c=0;
  PDBM.years.forEach((y,i)=>{ c+=PDBM.total[i]; });
  let cum=258244-PDBM.total.reduce((a,b)=>a+b,0);
  const cumSeries=PDBM.years.map((y,i)=>{ cum+=PDBM.total[i]; return [y,cum]; });
  $("#predVsExpChart").innerHTML = lineChart({w:430,h:230,log:true,y0:1e4,y1:5e8,x0:2000,x1:2026,
    series:[{points:cumSeries,color:C.slate,w:2.2,label:"measured, cumulative",lx:-4,anchor:"end",ly:-8},
            {points:afYears,color:C.brand,w:2.2,dots:true,label:"predicted",lx:-6,anchor:"end",ly:-9}],
    yTicks:[1e4,1e5,1e6,1e7,1e8], yFmt:v=>fmtShort(v), xTicks:[2000,2008,2016,2026], ml:44});
  $("#predLegend").innerHTML = `<span><i style="background:${C.slate}"></i>Experimental structures in the Protein Data Bank, running total</span>
    <span><i style="background:${C.brand}"></i>Predicted structures in the AlphaFold database, at each release</span>
    <span class="muted">${srcShort("pdb")} · ${srcShort("afdb")}</span>`;
  const f=FACTS;
  $("#st-hgp").innerHTML = "$2.7bn <em>per genome</em>";
  $("#st-genome").innerHTML = "$525 <em>per genome</em>";
  $("#st-em").textContent = f.emShare25.v+"%";
  $("#st-em-note").textContent = f.emShare25.n;
  $("#st-pdb").textContent = fmt(f.pdbTotal.v);
  $("#st-afdb").textContent = fmtShort(f.afdbTotal.v);
  $("#st-afdb-note").textContent = f.afdbTotal.n;
  $("#st-gpu").textContent = fmt(f.gpus.v);
  $("#st-gpu-note").textContent = f.gpus.n;
  $("#st-bioai").textContent = f.bioaiHubs.v;
  $("#st-bioai-note").textContent = "from 284 letters of intent";
  $("#genomeIndiaBlurb").innerHTML = `GenomeIndia sequenced 10,074 healthy Indians from 83 population groups
    and released the data through the Indian Biological Data Centre. The variant database published in 2026
    catalogues 136 million variants, 44 million of them absent from other databases. During the Covid-19
    pandemic the INSACOG network sequenced virus samples across the country to track variants. Almost all
    sequencers and their chemicals are imported. For comparison, UK Biobank has sequenced 500,000 people and
    linked their genomes to health records, and it is the linking to health outcomes, rather than the count
    of genomes, that makes such a collection useful for finding drug targets. The NITI Aayog roadmap
    proposes taking India's reference set to 50,000 people and then to 100,000. ${srcShort("gidbpaper")} · ${srcShort("niti26")}`;
  $("#enzShareInline").textContent = TRADE.enzymes.chinaPct.at(-2)+"%";
}

/* =====================================================================
   MODEL LAB
   ===================================================================== */
const GROUPS = [
  {g:"Design", keys:["dataIndex","hitBase"], tier:true},
  {g:"Build: where DNA comes from", keys:["domShare","leadImport","leadDom","asmManual","automation"]},
  {g:"Build: the input supply", keys:["chinaShare","shock","substitution"]},
  {g:"Read: instruments and access", keys:["projects","nCryo","nMS","nSeq","openDays","access"]},
  {g:"Read: the two relief valves", keys:["predShare","offshore","offshoreDays"], offshoreToggle:true}
];
const PRESETS = [
  {n:"India today", d:"The starting values, each one sourced or declared on the derivation tab.",
   p:{}, s:{tier:1,offshoreBlocked:false}},
  {n:"Booking reform only", d:"Nothing bought. Instrument time opened to outside users and second shifts paid for.",
   p:{access:0.70,openDays:320}, s:{}},
  {n:"Build side fixed", d:"Domestic DNA, automated assembly. Reading left as it is.",
   p:{domShare:0.80,automation:0.85}, s:{}},
  {n:"Read side fixed", d:"More instruments and more bookable time. Building left as it is.",
   p:{nCryo:20,nMS:110,nSeq:200,access:0.65,openDays:310}, s:{}},
  {n:"Both sides, 2035", d:"The build and read changes together, with frontier model access and ten times today's Indian data.",
   p:{domShare:0.80,automation:0.85,nCryo:20,nMS:110,nSeq:200,access:0.65,openDays:310,dataIndex:10,predShare:0.6}, s:{tier:2}},
  {n:"Input supply cut off", d:"A complete stop to the Chinese share of enzymes and nucleotides, with little substitution available.",
   p:{shock:1,substitution:0.2}, s:{}},
  {n:"Samples cannot leave", d:"The route to foreign measurement closed, on top of today's settings.",
   p:{}, s:{offshoreBlocked:true}}
];
function applyPreset(i){
  const pr=PRESETS[i];
  Object.keys(PARAMS).forEach(k=>P[k]=PARAMS[k].v);
  ST.tier=1; ST.offshoreBlocked=false;
  Object.assign(P,pr.p); Object.assign(ST,pr.s||{});
  buildControls(true); renderAll(); if(SIM) SIM.reset();
}
function renderPresets(){
  const box=$("#presetRow"); if(box.dataset.done) return; box.dataset.done=1;
  box.appendChild(el("span","tiny",'<b>Start from a scenario:</b>&nbsp;'));
  PRESETS.forEach((p,i)=>{ const b=el("button","btn sm"+(i===0?" p":""),esc(p.n));
    b.title=p.d; b.onclick=()=>applyPreset(i); box.appendChild(b); });
}

function sliderHTML(k){
  const d=PARAMS[k], v=P[k];
  const pctPos=((v-d.min)/(d.max-d.min)*100).toFixed(1);
  return `<div class="ctl" data-k="${k}">
    <div class="top"><label for="c-${k}">${esc(d.label)}</label><span class="out" id="o-${k}">${fmtCtl(k,v)}</span></div>
    <input type="range" id="c-${k}" min="${d.min}" max="${d.max}" step="${d.step}" value="${v}" style="--pct:${pctPos}%">
    <div class="hint">${esc(d.hint)}</div></div>`;
}
function fmtCtl(k,v){
  const d=PARAMS[k];
  if(d.unit==="share") return pct(v,0);
  if(d.unit==="× today") return v.toFixed(1)+"× today";
  if(d.unit==="per cycle") return pct(v,1)+" per cycle";
  if(d.unit==="severity") return v===0?"none":pct(v,0)+" of supply";
  if(d.unit==="days") return v+" days";
  if(d.unit==="days/year") return v+" days a year";
  return fmt(v)+" "+d.unit;
}
function buildControls(rebuild){
  const box=$("#controls");
  if(rebuild || !box.dataset.done){
    box.dataset.done=1; box.innerHTML="";
    GROUPS.forEach(gr=>{
      const g=el("div","ctlgroup"); g.innerHTML=`<div class="gh"><span>${esc(gr.g)}</span></div>`;
      if(gr.tier){
        g.innerHTML += `<div class="ctl"><div class="top"><label>Access to design tools</label></div>
          <div class="seg" id="tierSeg">${TIERS.map((t,i)=>`<button data-i="${i}">${esc(t.label)}</button>`).join("")}</div>
          <div class="hint" id="tierHint"></div></div>`;
      }
      g.innerHTML += gr.keys.map(sliderHTML).join("");
      if(gr.offshoreToggle){
        g.innerHTML += `<label class="switch" style="margin-top:4px"><input type="checkbox" id="offBlock" ${ST.offshoreBlocked?"checked":""}>
          <span>Block sample export</span></label>
          <div class="hint">Rules on moving biological samples or sequence data abroad can close this route. The model then sends all measurement into the domestic queue.</div>`;
      }
      box.appendChild(g);
    });
    box.appendChild(el("div","ctlgroup",`<div class="tiny">Every value here can be changed and nothing is saved.
      The derivation tab lists the basis for each one. The reset button returns everything to the
      starting values.</div><div class="btnrow" style="margin-top:9px"><button class="btn sm" id="resetAll">Reset to starting values</button></div>`));
    Object.keys(PARAMS).forEach(k=>{
      const inp=$("#c-"+k); if(!inp) return;
      inp.oninput=()=>{ P[k]=+inp.value;
        inp.style.setProperty("--pct",((P[k]-PARAMS[k].min)/(PARAMS[k].max-PARAMS[k].min)*100)+"%");
        $("#o-"+k).textContent=fmtCtl(k,P[k]); renderAll(); };
    });
    $$("#tierSeg button").forEach(b=>b.onclick=()=>{ ST.tier=+b.dataset.i; renderAll(); if(SIM) SIM.reset(); });
    $("#offBlock").onchange=e=>{ ST.offshoreBlocked=e.target.checked; renderAll(); if(SIM) SIM.reset(); };
    $("#resetAll").onclick=()=>applyPreset(0);
  }
  $$("#tierSeg button").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===ST.tier)));
  $("#tierHint").textContent = TIERS[ST.tier].note;
  const ob=$("#offBlock"); if(ob) ob.checked=ST.offshoreBlocked;
}

function renderLab(){
  const o=OUT, r=REQOUT;
  $("#labHeadline").innerHTML = `One trip round the loop takes <b>${o.T.toFixed(0)} days</b>, so a project
    gets <b>${o.cycles.toFixed(1)} attempts a year</b>. About <b>${pct(o.hit,1)}</b> of attempts produce a
    design that works, which puts a working design about <b>${(o.daysToDesign/30.4).toFixed(1)} months</b>
    away, at <b>${usd(o.cost.design)}</b> each.`;
  $("#labTiles").innerHTML = [
    ["Cycle length",o.T.toFixed(0)+" <em>days</em>","accent",o.worst.name+" is the longest stage"],
    ["Validated designs a year",fmt(o.designsPerYear,0),"teal","across "+fmt(P.projects)+" projects"],
    ["Cost per working design",usd(o.cost.design),"sand",usd(o.cost.cycle)+" per attempt"],
    ["Against the 2047 requirement",pct(r.ratio,0),"",fmt(r.perYear,0)+" a year implied"]
  ].map(t=>`<div class="stat ${t[2]}"><div class="lab">${t[0]}</div><div class="val">${t[1]}</div><div class="note">${t[3]}</div></div>`).join("");

  // stage bar
  const bar = o.stages.map(s=>`<div class="${s.cls}" style="flex-basis:${(s.days/o.T*100).toFixed(2)}%" title="${s.name}: ${s.days.toFixed(1)} days">${s.days/o.T>0.1?s.name:""}</div>`).join("");
  $("#labStageBar").innerHTML = bar;
  $("#cycleStageBar").innerHTML = bar;
  const leg = o.stages.map(s=>`<span><i style="background:${({design:"#7E93A8",build:"#C07D93",test:"#C09A5E",learn:"#3F7F80"})[s.k]}"></i>${s.name} ${s.days.toFixed(1)} d (${pct(s.days/o.T,0)})</span>`).join("");
  $("#labStageLegend").innerHTML=leg; $("#cycleLegend").innerHTML=leg;
  $("#labStageDetail").innerHTML = `
    <div class="kv"><span class="k">Waiting for DNA to arrive</span><span class="v">${days(o.dnaWait)}</span></div>
    <div class="kv"><span class="k">Assembling and confirming it</span><span class="v">${days(o.assembly)}</span></div>
    <div class="kv"><span class="k">Instrument service time, excluding waiting</span><span class="v">${days(INSTR.reduce((a,i)=>a+effIntensity(i,P)*i.ts,0))}</span></div>
    <div class="kv"><span class="k">Waiting for instruments</span><span class="v">${days(o.test.days-INSTR.reduce((a,i)=>a+effIntensity(i,P)*i.ts,0))}</span></div>
    <div class="kv"><span class="k">Input supply getting through</span><span class="v">${pct(o.avail,0)}</span></div>`;

  // live formula
  const tn=INSTR.reduce((a,i)=>a+effIntensity(i,P)*i.ts,0);
  $("#labFormula").innerHTML =
`<span class="cm">// one cycle, in days</span>
T = T<sub>design</sub> + T<sub>build</sub> + T<sub>test</sub>(T) + T<sub>learn</sub>
  = <span class="num">${o.design.toFixed(1)}</span> + <span class="num">${o.build.toFixed(1)}</span> + <span class="num">${o.test.days.toFixed(1)}</span> + <span class="num">${o.learn.toFixed(1)}</span>
  = <span class="v">${o.T.toFixed(1)} days</span>

<span class="cm">// build = waiting for DNA + assembly, slowed if inputs are short</span>
T<sub>build</sub> = [ s·L<sub>dom</sub> + (1−s)·L<sub>imp</sub> ] + A/r
  = [ ${P.domShare.toFixed(2)}·${P.leadDom} + ${(1-P.domShare).toFixed(2)}·${P.leadImport} ] + ${(P.asmManual-P.automation*(P.asmManual-1)).toFixed(1)}/${o.avail.toFixed(2)}
  = <span class="v">${o.build.toFixed(1)} days</span>

<span class="cm">// designs that work, per attempt</span>
p = p<sub>0</sub> · g<sub>tier</sub> · D<sup>α</sup> · r<sup>0.5</sup>
  = ${P.hitBase.toFixed(3)} · ${OUT.tier.mult.toFixed(2)} · ${P.dataIndex.toFixed(1)}<sup>0.10</sup> · ${o.avail.toFixed(2)}<sup>0.5</sup>
  = <span class="v">${pct(o.hit,2)}</span>

<span class="cm">// national throughput</span>
designs/year = N · (365/T) · p = ${fmt(P.projects)} · ${o.cycles.toFixed(2)} · ${o.hit.toFixed(4)} = <span class="v">${fmt(o.designsPerYear,0)}</span>`;
  $("#labFormulaNote").innerHTML = `T appears on both sides of the first line, because the queue depends on
    how often projects come back to it. The model finds the single value of T where the two sides agree.
    Service time without waiting is only ${days(tn)}; everything beyond that is queueing.`;

  // gauges
  $("#labGauges").innerHTML = o.test.detail.map(d=>{
    const sub = d.rho>=0.99 ? "full" : d.rho>0.9 ? "congested" : d.rho>0.75 ? "tight" : "comfortable";
    return `<div>${gauge(d.rho, d.name+" · "+fmt(d.n)+" units", sub)}</div>`;
  }).join("");
  $("#labQueueTable").innerHTML = `<thead><tr><th>Instrument</th><th class="n">Units</th><th class="n">Jobs per cycle</th>
    <th class="n">Bookable days a year</th><th class="n">Days demanded</th><th class="n">Utilisation</th>
    <th class="n">Wait per job</th><th class="n">Days added to a cycle</th></tr></thead><tbody>`+
    o.test.detail.map(d=>`<tr><td>${d.name}</td><td class="n">${fmt(d.n)}</td><td class="n">${d.intensity.toFixed(2)}</td>
      <td class="n">${fmt(d.capacity,0)}</td><td class="n">${fmt(d.demand,0)}</td>
      <td class="n" style="color:${d.rho>0.9?C.bad:d.rho>0.75?C.sand:C.ok}">${pct(d.rho,0)}</td>
      <td class="n">${d.wait.toFixed(1)}</td><td class="n">${d.contribution.toFixed(1)}</td></tr>`).join("")+
    `</tbody>`;

  // costs
  const cr=[["Custom DNA and oligos",o.cost.dna],["Enzymes, reagents and plasticware",o.cost.reagent],
    ["Instrument time",o.cost.instr],["Skilled labour, "+o.T.toFixed(0)+" days",o.cost.labour],
    ["Overhead at "+pct(EXP.overhead.v,0),o.cost.overhead]];
  const tot=o.cost.cycle;
  $("#labCostTable").innerHTML = `<thead><tr><th>Line</th><th class="n">$ per cycle</th><th class="n">Share</th></tr></thead><tbody>`+
    cr.map(c=>`<tr><td>${c[0]}</td><td class="n">${fmt(c[1],0)}</td><td class="n">${pct(c[1]/tot,0)}</td></tr>`).join("")+
    `<tr><td><b>One attempt</b></td><td class="n"><b>${fmt(tot,0)}</b></td><td class="n">100%</td></tr>
     <tr><td><b>One design that works</b>, at ${pct(o.hit,1)} success</td><td class="n"><b>${fmt(o.cost.design,0)}</b></td><td class="n">—</td></tr></tbody>`;
  $("#econCostTable").innerHTML = $("#labCostTable").innerHTML;
  $("#costDonut").innerHTML = donut(cr.map((c,i)=>({name:c[0],v:c[1],color:[C.brand,C.teal,C.sand,C.slate,"#D8CFD3"][i]})),
    {big:usd(tot).replace("$","$"),small:"per attempt"},190);
  $("#costLegend").innerHTML = cr.map((c,i)=>`<div class="kv"><span class="k"><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${[C.brand,C.teal,C.sand,C.slate,"#D8CFD3"][i]};margin-right:6px"></i>${c[0]}</span><span class="v">${pct(c[1]/tot,0)}</span></div>`).join("");

  renderSensitivity(); renderSweep();
  $("#cycleLoop").innerHTML = loopDiagram(o);
  const sv=$("#simVsEq");
  if(sv) sv.innerHTML = `The ring on the left says ${o.T.toFixed(0)} days. Left running for a few hundred
    simulated days, the crowd on the right usually settles a little below it, and the gap widens as the
    instruments fill up. The difference comes from how
    arrivals behave. The equation uses the standard waiting formula, which assumes jobs turn up at random
    and independently. In the simulation, a fixed set of projects goes round the loop in sequence, so
    arrivals are spread out rather than clustered, and a smoother arrival pattern produces shorter queues
    for the same utilisation. Both are defensible pictures of the same system: the equation is closer to a
    national pool of unrelated groups all booking independently, and the simulation is closer to a single
    well-run facility with a known set of users. Treating the two as a range, rather than picking one, is
    the honest reading, and the range widens as utilisation rises.`;
  $("#feedbackBlurb").innerHTML = `Speeding up one stage does not always shorten the cycle. With the number
    of projects held fixed, a faster build sends work to the instruments sooner, the queue grows, and part
    of the saving is given back. At the current settings, building takes ${days(o.build)} and waiting for
    instruments takes ${days(o.test.days-INSTR.reduce((a,i)=>a+effIntensity(i,P)*i.ts,0))}. Setting the build
    side to its best values and leaving reading alone changes the whole cycle by
    ${(()=>{const q=Object.assign({},P,{domShare:0.8,automation:0.85});
      const a=runModel(q,ST); return (o.T-a.T).toFixed(0);})()} days. Opening instrument time instead changes it by
    ${(()=>{const q=Object.assign({},P,{access:Math.min(1,P.access+0.35)});
      const a=runModel(q,ST); return (o.T-a.T).toFixed(0);})()} days. That is the whole argument of this dashboard in two numbers.`;
}

/* ---------- sensitivity ---------- */
const SENS = [
  {k:"access",  d:{access:0.35},  n:"Open 35 points more instrument time"},
  {k:"openDays",d:{openDays:60},  n:"Run instruments 60 more days a year"},
  {k:"nCryo",   d:{nCryo:8},      n:"Add 8 cryo-EM facilities"},
  {k:"domShare",d:{domShare:0.5}, n:"Source half as much DNA at home"},
  {k:"automation",d:{automation:0.4},n:"Automate 40 points more of building"},
  {k:"predShare",d:{predShare:0.3},n:"Predict 30 points more of structures"},
  {k:"dataIndex",d:{dataIndex:9}, n:"Ten times today's Indian data"},
  {k:"hitBase", d:{hitBase:0.02}, n:"Raise base success by 2 points"},
  {k:"projects",d:{projects:200}, n:"Add 200 projects"},
  {k:"nMS",     d:{nMS:40},       n:"Add 40 mass spectrometers"},
  {k:"nSeq",    d:{nSeq:80},      n:"Add 80 sequencers"}
];
function renderSensitivity(){
  const base=OUT.designsPerYear;
  const rows=SENS.map(s=>{
    const q=Object.assign({},P);
    Object.keys(s.d).forEach(k=>q[k]=Math.min(PARAMS[k].max, P[k]+s.d[k]));
    const a=runModel(q,ST);
    return {label:s.n, delta:a.designsPerYear-base, T:a.T};
  });
  // tier move
  if(ST.tier<2){ const a=runModel(P,{tier:2,offshoreBlocked:ST.offshoreBlocked});
    rows.push({label:"Move to frontier model access", delta:a.designsPerYear-base, T:a.T}); }
  rows.sort((a,b)=>b.delta-a.delta);
  const max=Math.max(...rows.map(r=>Math.abs(r.delta)),1);
  $("#labSens").innerHTML = barChart({w:540,rh:23,lw:230,max,
    rows:rows.map(r=>({label:r.label, v:Math.abs(r.delta),
      color:r.delta>=0?C.teal:C.bad,
      right:(r.delta>=0?"+":"−")+fmt(Math.abs(r.delta),0)+" designs · "+r.T.toFixed(0)+" d",
      title:(r.delta>=0?"+":"")+fmt(r.delta,0)+" validated designs a year"}))});
}

/* ---------- one-at-a-time sweep ---------- */
const SWEEPS=[
  {k:"access",n:"Bookable instrument time"},{k:"nCryo",n:"Cryo-EM facilities"},
  {k:"projects",n:"Projects running at once"},{k:"domShare",n:"DNA made in India"},
  {k:"automation",n:"Automation of building"},{k:"predShare",n:"Structures from prediction"},
  {k:"openDays",n:"Instrument operating days"},{k:"shock",n:"Interruption to inputs"}];
let sweepPick=0;
function renderSweep(){
  const box=$("#sweepPick");
  if(!box.dataset.done){ box.dataset.done=1;
    SWEEPS.forEach((s,i)=>{ const b=el("button",null,esc(s.n)); b.onclick=()=>{sweepPick=i;renderSweep();}; box.appendChild(b); }); }
  $$("#sweepPick button").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===sweepPick)));
  const s=SWEEPS[sweepPick], d=PARAMS[s.k];
  const pts=[], pts2=[];
  const N=46;
  for(let i=0;i<=N;i++){
    const v=d.min+(d.max-d.min)*i/N;
    const q=Object.assign({},P); q[s.k]=v;
    const a=runModel(q,ST);
    pts.push([v, Math.min(a.T, 400)]);
    pts2.push([v, a.designsPerYear]);
  }
  const maxD=Math.max(...pts2.map(p=>p[1]));
  const scale=Math.max(...pts.map(p=>p[1]))/Math.max(maxD,1);
  $("#sweepChart").innerHTML = lineChart({w:560,h:230,
    series:[{points:pts,color:C.brand,w:2.2,label:"days per cycle",labelAt:pts[Math.floor(N*0.18)],ly:-10},
            {points:pts2.map(p=>[p[0],p[1]*scale]),color:C.teal,w:1.8,dash:"4 3",label:"validated designs a year",labelAt:pts2[Math.floor(N*0.62)].slice(),ly:-10}],
    y0:0, yFmt:v=>v.toFixed(0),
    xTicks:[d.min,(d.min+d.max)/2,d.max], xFmt:v=>fmtCtl(s.k,v), ml:40, mr:30,
    marks:[{x:P[s.k],label:"current"}]});
  $("#sweepNote").innerHTML = `Solid line: days per cycle, left-hand scale. Dashed line: validated designs a
    year, rescaled onto the same axis so the shapes can be compared. The dotted vertical line is where the
    control sits now. ${sweepNote(s.k)}`;
}
function sweepNote(k){
  const notes={
    access:"The curve is steep at the left and flat at the right. Below about half, every extra point of bookable time buys a lot. Past that, the queue has gone and more makes little difference.",
    nCryo:"A cliff rather than a slope. Up to the point where demand fits inside capacity each added facility shortens the cycle sharply; after it, extra microscopes sit idle.",
    projects:"Rising, because more projects chase the same instruments. This is the one control where more is not better for the individual project, though national output still rises until the queue overwhelms it.",
    domShare:"A straight line, because the wait for DNA is a weighted average of two lead times. The slope is the difference between them.",
    automation:"Flat in the middle when the instruments are the binding constraint: time saved in building is given back in the queue.",
    predShare:"Falling, because prediction takes demand off the scarcest instrument. It flattens once structure determination stops being congested.",
    openDays:"The same shape as bookable time, and reachable with operating money rather than capital.",
    shock:"Flat at first, then steepening. A partial interruption is absorbed; a deep one is not."};
  return notes[k]||"";
}

/* =====================================================================
   DERIVATION TAB
   ===================================================================== */
const STEPS = [
  {h:"Start with the thing being measured",
   b:`<p>The explainer ends on a claim that can be turned into arithmetic: a country's speed in
      biotechnology is how fast it completes the design-build-test-learn loop, and a weakness at any step
      slows the whole of it. So the quantity to model is the length of one trip round the loop, in days,
      and the share of trips that produce something that works.</p>
      <p>Everything else follows from those two. Cycles a year is 365 divided by the length. Designs a year
      is cycles a year multiplied by the success rate and by the number of projects. Cost per working
      design is the cost of one attempt divided by the success rate.</p>`,
   f:`T = T<sub>design</sub> + T<sub>build</sub> + T<sub>test</sub> + T<sub>learn</sub>`},

  {h:"Build: the wait for DNA is a weighted average of two lead times",
   b:`<p>A project gets its custom DNA either from abroad or from a domestic supplier or benchtop machine.
      The expected wait is the weighted average of the two lead times, with the weight being the share
      sourced domestically.</p>
      <p><b>Why 21 days for an import.</b> The explainer says custom DNA ordered from abroad takes days or
      weeks to arrive. Three weeks sits in the middle of that range and includes customs. The slider runs
      from 5 to 60 days, so anyone with a better figure can use it.</p>
      <p><b>Why 2 days for domestic.</b> Enzymatic benchtop synthesis runs overnight, and a day is needed
      to check the product. Those machines began reaching India through distributors in 2026.</p>
      <p><b>Why a weighted average rather than the longer of the two.</b> A project orders what it needs for
      one design from one place. Over many cycles the average wait is the mix of the two.</p>`,
   f:`L<sub>dna</sub> = s·L<sub>dom</sub> + (1−s)·L<sub>imp</sub>`},

  {h:"Build: assembly time falls with automation and rises when inputs are short",
   b:`<p>Assembly by hand is set at 12 days: joining the pieces, putting them into cells, growing the cells
      and sequencing to confirm the result. The explainer notes that Golden Gate and Gibson assembly turn
      weeks of work into a day, so the floor is set at one day and automation moves the figure linearly
      between the two.</p>
      <p><b>Why linear.</b> A biofoundry automates discrete steps, and each one removes roughly the same
      amount of hands-on time. A curve would imply knowledge about where the returns bend that is not
      available.</p>
      <p><b>Why dividing by availability.</b> If the enzymes needed for PCR and ligation are short, work
      does not slow smoothly; it stops and restarts. Dividing by the share of supply getting through gives
      that behaviour: at half supply, assembly takes twice as long. The relation is a modelling choice and
      the shape matters more than the exact value, which is why the shock dial is there to be moved.</p>`,
   f:`A = A<sub>manual</sub> − a·(A<sub>manual</sub> − 1)<br>T<sub>build</sub> = L<sub>dna</sub> + A/r`},

  {h:"Inputs: how much supply gets through",
   b:`<p>This is the one place in the model where the number is measured rather than assumed. India's own
      customs records show that in 2025 China supplied 56.2% of India's enzyme imports under HS 3507, and
      68.3% of imports under HS 293499, which is where nucleic acids sit. Weighted by import value the two
      come to 65%, and that is the starting value of the China share dial.</p>
      <p>The shock dial sets how much of that share stops. The substitution dial sets how much of the loss
      another supplier can cover inside the same cycle. Denmark, Germany and the United States already
      supply part of India's enzymes, so substitution is not zero, and the default of one half is a
      judgement.</p>
      <p><b>Why a floor of 0.15.</b> Without one, a complete stop with no substitution divides by zero.
      Some supply always gets through, from stock on the shelf and from laboratories making their own
      enzymes. The floor is arbitrary and only matters at the extreme right of the shock dial.</p>`,
   f:`r = max( 0.15, 1 − χ·σ·(1−ψ) )`},

  {h:"Test: service time is short and waiting time is not",
   b:`<p>Three instrument classes are modelled. Every cycle needs sequencing to confirm the construct, so
      its intensity is 1. Protein or metabolite measurement is needed on about half of cycles. A structure
      is needed on roughly one cycle in eight.</p>
      <p>Capacity is the number of instruments multiplied by the days each runs in a year multiplied by the
      share of that time outside users can book. That last term is the policy variable: an instrument that
      exists but cannot be booked adds nothing to this pool.</p>
      <p>Demand is the number of projects multiplied by cycles a year multiplied by jobs per cycle
      multiplied by instrument-days per job.</p>`,
   f:`capacity<sub>i</sub> = n<sub>i</sub> · H · b<br>demand<sub>i</sub> = N · (365/T) · k<sub>i</sub> · t<sub>i</sub> · (1−f)<br>ρ<sub>i</sub> = demand<sub>i</sub> / capacity<sub>i</sub>`},

  {h:"Test: why waiting time explodes near full capacity",
   b:`<p>The waiting formula comes from queueing theory. For jobs that arrive at random and are served one
      at a time in the order they arrive, the expected wait is the service time multiplied by ρ/(1−ρ),
      where ρ is utilisation. The result dates from the 1950s and is standard.</p>
      <p>The shape is what matters for policy. At 50% utilisation a job waits about as long as it takes to
      serve. At 90% it waits nine times as long. At 98%, forty-nine times. A facility that looks
      efficiently used at 95% is imposing a delay on everyone in the queue that is nineteen times the
      length of the work itself.</p>
      <p><b>Why this formula rather than a more realistic one.</b> Real booking systems batch jobs, hold
      slots and give priority, and a model of a specific booking system would behave differently, usually
      better for priority users and worse for the rest. The simple formula gives the right shape with one
      parameter and no invented detail. The honest statement is that it will understate waiting where
      arrivals cluster and overstate it where scheduling is good.</p>
      <p><b>Why the exponent-free form.</b> No exponent is fitted here; the relation is derived, not
      chosen.</p>`,
   f:`W<sub>i</sub> = t<sub>i</sub> · ρ<sub>i</sub> / (1 − ρ<sub>i</sub>)<br>T<sub>test</sub> = Σ k<sub>i</sub>·[ (1−f)·(t<sub>i</sub>+W<sub>i</sub>) + f·T<sub>offshore</sub> ]`,
   extra:"gaugeDemo"},

  {h:"The loop inside the loop, and how it is solved",
   b:`<p>Test time depends on the cycle length, because a shorter cycle means projects return to the
      instruments more often. Cycle length depends on test time. That is a balancing feedback loop of the
      kind a system-dynamics model is built from, and it has to be solved rather than simply evaluated.</p>
      <p>Write f(T) = fixed stages + test time at T − T. Test time falls as T rises, so f is strictly
      decreasing, which means there is exactly one value of T where f(T) = 0. The model finds it by
      bisection: take an interval that is known to contain the answer and halve it 120 times. The result is
      the same every time, which matters for a model people are going to drag sliders on: an iterative
      solver would flicker between two answers near the congestion point.</p>
      <p>This feedback is the reason an improvement to one stage sometimes does nothing to the total. It is
      not a bug in the model, and it is not a claim that building faster is pointless. It follows from
      holding the number of projects fixed. If the number of projects grows with capacity, which is what
      happens over years rather than months, the saving shows up as more work done rather than as a shorter
      cycle.</p>`,
   f:`solve: T = T<sub>design</sub> + T<sub>build</sub> + T<sub>test</sub>(T) + T<sub>learn</sub>`},

  {h:"Yield: why the exponent on data is 0.10 and not 1",
   b:`<p>The share of attempts that work starts from a base rate and is multiplied by three factors.</p>
      <p><b>The tier multiplier.</b> Moving from local tools to open models to frontier access multiplies
      the base rate by 1.0, 1.4 and 1.9. Those are judgements. There is no published figure for how much a
      frontier life-science model raises the hit rate of an Indian laboratory's designs, and anyone who
      quotes one is guessing. The numbers are set so that the best case roughly doubles the hit rate, which
      is at the optimistic end of what tool improvements have done in comparable settings.</p>
      <p><b>The data term, D<sup>α</sup> with α = 0.10.</b> The exponent is the most important single choice
      in the model, so it is worth being explicit. Model quality improves with training data along a power
      law with a small exponent, which is the shape found across machine-learning scaling studies. A small
      exponent means strongly diminishing returns. At α = 0.10, ten times the data raises the hit rate by
      10<sup>0.10</sup> = 1.26 times, and a hundred times the data by 1.58 times.</p>
      <p>Setting α = 1 would say ten times the data gives ten times the hit rate, which nothing supports.
      Setting α = 0 would say data does not matter, which contradicts why the data gap is named as a
      constraint in the first place. A value of 0.10 is deliberately at the pessimistic end: it makes the
      case for building Indian datasets harder rather than easier, which is the right direction for a
      number that cannot be checked.</p>
      <p><b>The reagent term, r<sup>0.5</sup>.</b> Poor or substituted reagents lose builds as well as
      delaying them. The square root makes the penalty on yield milder than the penalty on time, because a
      laboratory can usually repeat a failed step rather than abandon the design. An exponent of 1 would
      make a half-supplied laboratory half as likely to succeed per attempt, which is too harsh when the
      delay is already being counted.</p>`,
   f:`p = p<sub>0</sub> · g<sub>tier</sub> · D<sup>α</sup> · r<sup>0.5</sup>,&nbsp; α = 0.10`,
   extra:"alphaDemo"},

  {h:"Throughput and the cost of a design that works",
   b:`<p>Cycles a year is 365 divided by cycle length. National throughput is projects multiplied by cycles
      a year multiplied by the hit rate. The expected number of attempts before one works is 1/p, so the
      expected time to a working design is T/p and the expected cost is the cost of an attempt divided by
      p.</p>
      <p>The cost of an attempt is built from five lines, each with its own assumed value listed in the
      table below. The labour line is the one that moves on its own: it is the cycle length multiplied by a
      day rate, so a queue raises cost even when nothing is bought. Work sent abroad is charged at 2.2
      times the domestic instrument rate.</p>`,
   f:`cycles/year = 365/T<br>designs/year = N · (365/T) · p<br>cost per working design = C<sub>cycle</sub> / p`},

  {h:"Turning the target into a required flow of designs",
   b:`<p>The last step connects the loop to the published targets. Rather than asserting how much output a
      design creates, which would be the weakest link in any such chain, the arithmetic runs backwards from
      the target.</p>
      <p>Take the 2047 figure of $2.6 trillion. Decide what share of it has to be novel, intellectual
      property-bearing output rather than volume manufacturing, which is where India's bioeconomy sits
      today. Divide by the revenue a mature product line earns. That gives the number of product lines.
      Divide by the share of validated designs that become products, which is small because a design that
      works at the bench still has to pass scale-up, regulation and the market. That gives the number of
      validated designs, and dividing by 22 years gives the flow a year.</p>
      <p>Every one of those four numbers is a dial, and the answer moves a great deal across their
      plausible ranges. That is the finding, not a weakness: the required flow is not knowable to one
      significant figure, and the useful question is whether the current loop is in the right order of
      magnitude. It is not.</p>`,
   f:`designs/year needed = ( target · ν / R ) / φ / years`}
];
function renderDerivation(){
  const box=$("#derivationSteps");
  if(!box.dataset.done){
    box.dataset.done=1;
    STEPS.forEach((s,i)=>{
      const d=el("div","card");
      d.innerHTML=`<div class="step"><div class="sh">Step ${i+1}</div><h3>${esc(s.h)}</h3>
        <div class="formula" style="margin:8px 0 10px">${s.f}</div>
        <div class="prose" style="font-size:12.9px">${s.b}</div>
        ${s.extra?`<div id="dx-${s.extra}" style="margin-top:10px"></div>`:""}</div>`;
      box.appendChild(d);
    });
  }
  const g=$("#dx-gaugeDemo");
  if(g) g.innerHTML = `<div class="tablewrap"><table><thead><tr><th class="n">Utilisation</th>
    <th class="n">Wait, as a multiple of service time</th><th class="n">A 4-day cryo-EM job then waits</th></tr></thead><tbody>`+
    [0.5,0.7,0.8,0.9,0.95,0.98].map(r=>`<tr><td class="n">${pct(r,0)}</td><td class="n">${(r/(1-r)).toFixed(1)}×</td>
      <td class="n">${(4*r/(1-r)).toFixed(0)} days</td></tr>`).join("")+`</tbody></table></div>`;
  const a=$("#dx-alphaDemo");
  if(a) a.innerHTML = `<div class="tablewrap"><table><thead><tr><th class="n">Indian data, relative to today</th>
    <th class="n">α = 0.10 (used here)</th><th class="n">α = 0.25</th><th class="n">α = 0.5</th></tr></thead><tbody>`+
    [1,5,10,50,100].map(d=>`<tr><td class="n">${d}×</td><td class="n">${Math.pow(d,0.1).toFixed(2)}×</td>
      <td class="n">${Math.pow(d,0.25).toFixed(2)}×</td><td class="n">${Math.pow(d,0.5).toFixed(2)}×</td></tr>`).join("")+
    `</tbody></table></div><div class="tiny" style="margin-top:6px">The same data growth under three
    exponents. The choice of 0.10 is the most conservative of the three, and the recommendation about
    Indian data survives it, which is the test a coefficient like this should pass.</div>`;

  $("#fullFormula").innerHTML =
`<span class="cm">// inputs</span>
r = max(0.15, 1 − χ·σ·(1−ψ))

<span class="cm">// build</span>
L = s·L<sub>dom</sub> + (1−s)·L<sub>imp</sub>
A = A<sub>man</sub> − a·(A<sub>man</sub>−1)
T<sub>B</sub> = L + A/r

<span class="cm">// test, solved for T</span>
ρ<sub>i</sub> = N·(365/T)·k<sub>i</sub>·t<sub>i</sub>·(1−f) / (n<sub>i</sub>·H·b)
W<sub>i</sub> = t<sub>i</sub>·ρ<sub>i</sub>/(1−ρ<sub>i</sub>)
T<sub>T</sub> = Σ k<sub>i</sub>[(1−f)(t<sub>i</sub>+W<sub>i</sub>) + f·T<sub>off</sub>]

<span class="cm">// the cycle</span>
T = T<sub>D</sub> + T<sub>B</sub> + T<sub>T</sub>(T) + T<sub>L</sub>

<span class="cm">// yield and output</span>
p = p<sub>0</sub>·g·D<sup>0.10</sup>·r<sup>0.5</sup>
designs/yr = N·(365/T)·p
$ per design = C<sub>cycle</sub>/p

<span class="cm">// the requirement</span>
needed/yr = (target·ν/R)/φ/years`;

  const o=OUT;
  $("#deriveCurrent").innerHTML = [
    ["r, input supply getting through",pct(o.avail,0)],["L, wait for DNA",days(o.dnaWait)],
    ["A/r, assembly",days(o.assembly)],["T<sub>B</sub>, build",days(o.build)],
    ["T<sub>T</sub>, test",days(o.test.days)],["T, cycle",days(o.T)],
    ["p, hit rate",pct(o.hit,2)],["designs a year",fmt(o.designsPerYear,0)],
    ["needed a year",fmt(REQOUT.perYear,0)]
  ].map(r=>`<div class="kv"><span class="k">${r[0]}</span><span class="v">${r[1]}</span></div>`).join("");

  // parameter table
  const rows=[];
  Object.keys(PARAMS).forEach(k=>rows.push({n:PARAMS[k].label,v:fmtCtl(k,P[k]),b:PARAMS[k].basis,src:PARAMS[k].basis.startsWith("SRC")}));
  Object.keys(EXP).forEach(k=>rows.push({n:EXP[k].label,v:String(EXP[k].v),b:EXP[k].basis,src:EXP[k].basis.startsWith("SRC")}));
  INSTR.forEach(i=>rows.push({n:i.name+": "+i.intensity+" jobs per cycle, "+i.ts+" instrument-days each, $"+i.rate+" a day",
    v:"—",b:"ASSUMPTION. "+i.basis,src:false}));
  TIERS.forEach(t=>rows.push({n:"Design tier: "+t.label,v:t.days+" days, ×"+t.mult.toFixed(2)+" on yield",
    b:"ASSUMPTION. "+t.note+" The multiplier has no published basis and is set so that the best case roughly doubles the hit rate.",src:false}));
  Object.keys(REQ).filter(k=>REQ[k].basis).forEach(k=>rows.push({n:REQ[k].label,v:String(REQ[k].v)+" "+(REQ[k].unit||""),b:REQ[k].basis,src:REQ[k].basis.startsWith("SRC")}));
  rows.sort((a,b)=>(b.src?1:0)-(a.src?1:0));
  $("#paramTable").innerHTML=`<thead><tr><th>Quantity</th><th>Current value</th><th>Basis</th></tr></thead><tbody>`+
    rows.map(r=>`<tr><td><b>${r.n}</b></td><td class="n">${r.v}</td>
      <td><span class="pill ${r.src?"g":"n"}" style="margin-right:6px">${r.src?"sourced":"judgement"}</span>${esc(r.b.replace(/^(SRC|ASSUMPTION|SCENARIO DIAL)\.?\s*/,""))}</td></tr>`).join("")+`</tbody>`;
}

/* =====================================================================
   ECONOMICS
   ===================================================================== */
function renderEcon(){
  // path chart
  const act=BIOPATH.actual, tgt=[[2025,195.3]].concat(BIOPATH.targets);
  $("#pathChart").innerHTML = lineChart({w:560,h:250,log:true,y0:8,y1:4000,x0:2014,x1:2047,
    series:[{points:act,color:C.brand,w:2.4,dots:true,label:"reported",labelAt:act[4],ly:-12,lx:0,anchor:"middle"},
            {points:tgt,color:C.teal,w:2.2,dash:"5 4",dots:true,label:"projected",labelAt:tgt[2],ly:14,lx:0,anchor:"middle"}],
    yTicks:[10,100,1000],yFmt:v=>"$"+fmtShort(v)+"n",xTicks:[2014,2020,2025,2030,2035,2047],ml:48,mr:24});
  $("#pathLegend").innerHTML=`<span><i style="background:${C.brand}"></i>Reported size, India BioEconomy Reports</span>
    <span><i style="background:${C.teal}"></i>NITI Aayog projection</span><span class="muted">log scale · ${srcShort("iber26")} · ${srcShort("niti26")}</span>`;
  $("#pathNote").textContent = BIOPATH.note;

  const g1=cagr(195.3,392,5), g2=cagr(195.3,691,10), g3=cagr(195.3,2600,22);
  const hist=cagr(10,195.3,11);
  $("#cagrTiles").innerHTML=[
    ["To $392bn by 2030",pct(g1,1),"accent","compound annual growth needed"],
    ["To $691bn by 2035",pct(g2,1),"teal","compound annual growth needed"],
    ["To $2.6tn by 2047",pct(g3,1),"sand","compound annual growth needed"]
  ].map(t=>`<div class="stat ${t[2]}"><div class="lab">${t[0]}</div><div class="val">${t[1]}</div><div class="note">${t[3]}</div></div>`).join("");
  $("#cagrBlurb").innerHTML = `The reported series grew at about ${pct(hist,0)} a year between 2014 and 2025,
    though part of that reflects changes in what was counted rather than growth of that size. The 2047
    target needs ${pct(g3,1)} a year sustained for 22 years. For context, the figure quoted for 2025 alone
    was 17.9%. Sustaining a rate close to the recent one for two decades is the whole of the challenge, and
    the composition matters as much as the rate: a bioeconomy that grows by making more of the same things
    runs into the margins of commodity manufacturing, while one that grows by making new things depends on
    the loop this dashboard models. The arithmetic below takes the second route and asks what it requires.`;

  // requirement controls
  const rc=$("#reqControls");
  if(!rc.dataset.done){
    rc.dataset.done=1;
    const defs=[["novelShare",REQ.novelShare],["revPerLine",REQ.revPerLine],["commercialRate",REQ.commercialRate]];
    rc.innerHTML = defs.map(([k,d])=>`<div class="ctl"><div class="top"><label for="r-${k}">${esc(d.label)}</label>
      <span class="out" id="ro-${k}">—</span></div>
      <input type="range" id="r-${k}" min="${d.min}" max="${d.max}" step="${d.step}" value="${RQ[k]}">
      <div class="hint">${esc(d.basis.replace(/^(SRC|ASSUMPTION)\.?\s*/,""))}</div></div>`).join("");
    defs.forEach(([k])=>{ $("#r-"+k).oninput=e=>{ RQ[k]=+e.target.value; renderAll(); }; });
  }
  $("#ro-novelShare").textContent=pct(RQ.novelShare,0);
  $("#ro-revPerLine").textContent="$"+RQ.revPerLine+"mn a year";
  $("#ro-commercialRate").textContent=pct(RQ.commercialRate,0);
  const r=REQOUT;
  $("#reqFormula").innerHTML =
`novel output = <span class="num">${RQ.target2047}</span> bn × <span class="num">${RQ.novelShare.toFixed(2)}</span> = <span class="v">$${fmt(RQ.target2047*RQ.novelShare,0)} bn</span> a year
product lines = $${fmt(r.novelOutput,0)} mn ÷ <span class="num">${RQ.revPerLine}</span> mn = <span class="v">${fmt(r.lines,0)}</span>
validated designs = ${fmt(r.lines,0)} ÷ <span class="num">${RQ.commercialRate.toFixed(2)}</span> = <span class="v">${fmt(r.designsNeeded,0)}</span>
per year, over ${RQ.years} years = <span class="v">${fmt(r.perYear,0)} a year</span>`;
  $("#reqHeadline").innerHTML = `The target implies about <b>${fmt(r.perYear,0)} validated designs a year</b>.
    The loop at its current settings produces <b>${fmt(OUT.designsPerYear,0)}</b>, which is
    <b>${pct(r.ratio,0)}</b> of it.`;
  $("#reqDetail").innerHTML = `
    <div class="kv"><span class="k">Novel output needed in 2047</span><span class="v">$${fmt(RQ.target2047*RQ.novelShare,0)}bn a year</span></div>
    <div class="kv"><span class="k">Mature product lines that implies</span><span class="v">${fmt(r.lines,0)}</span></div>
    <div class="kv"><span class="k">Validated designs behind them</span><span class="v">${fmt(r.designsNeeded,0)}</span></div>
    <div class="kv"><span class="k">Average flow needed</span><span class="v">${fmt(r.perYear,0)} a year</span></div>
    <div class="kv"><span class="k">Flow at current settings</span><span class="v">${fmt(OUT.designsPerYear,0)} a year</span></div>
    <div class="tiny" style="margin-top:9px">${r.ratio<0.5
      ? "A gap of this size does not close by making the loop faster alone. With the number of projects fixed, cycle length has a floor set by the work itself, so the number of groups running full cycles has to grow as well. That is a question about people and institutions rather than about instruments."
      : r.ratio<1.5 ? "The flow and the requirement are of the same order, which means the assumptions in this chain are now doing the work. Moving the revenue per product line or the conversion rate changes the verdict, so neither should be treated as settled."
      : "At these settings the loop produces more than the chain requires, which usually means the revenue per product line or the conversion rate has been set optimistically. Both are worth testing downwards."}</div>
    <div class="tiny" style="margin-top:7px"><b>How much weight this bears.</b> Across the plausible range of
    the three dials above, the required flow runs from under ten designs a year to several hundred thousand.
    So the level is not knowable, and any single figure quoted from this chain would be false precision.
    What survives the range is the ordering: at the starting settings the loop is short of the requirement by
    a factor rather than by a margin, and the dials that close the most of that gap are the ones on the
    reading side of the loop.</div>`;

  // learning curve
  LEARN_RATE = +$("#learnRate").value/100;
  $("#learnRateOut").textContent = pct(LEARN_RATE,0)+" per doubling";
  const b = LEARN_RATE>0 ? -Math.log2(1-LEARN_RATE) : 0;
  const C1 = OUT.cost.design;
  const pts=[]; for(let n=1;n<=4096;n*=1.25) pts.push([n, C1*Math.pow(n,-b)]);
  $("#learnChart").innerHTML = lineChart({w:460,h:200,log:true,y0:Math.max(1000,C1*Math.pow(4096,-b)*0.7),y1:C1*1.2,x0:1,x1:4096,
    series:[{points:pts,color:C.brand,w:2.2,area:true}],
    xTicks:[1,1024,2048,3072,4096],xFmt:v=>fmtShort(v),yFmt:v=>"$"+fmtShort(v),ml:46});
  $("#learnFormula").innerHTML =
`b = −log₂(1 − <span class="num">${LEARN_RATE.toFixed(2)}</span>) = <span class="v">${b.toFixed(4)}</span>
C(n) = C₁ · n<sup>−b</sup>
C(1) = <span class="v">${usd(C1)}</span>   C(100) = <span class="v">${usd(C1*Math.pow(100,-b))}</span>   C(1000) = <span class="v">${usd(C1*Math.pow(1000,-b))}</span>
<span class="cm">// at ${fmt(OUT.designsPerYear,0)} designs a year, 1000 cumulative designs takes ${(1000/Math.max(OUT.designsPerYear,0.01)).toFixed(1)} years</span>`;

  // roadmap gaps
  const gaps=[
    ["Imported inputs","High production costs come from dependence on imported raw materials, and low-cost imports of enzymes, CRISPR kits and reagents are named as a competitive threat."],
    ["Scale-up infrastructure","Limited facilities meeting good manufacturing and laboratory practice for biofoundry work and scale-up."],
    ["Computing for biology","High-performance computing for biology is described as underdeveloped, with a national computational biology grid proposed."],
    ["Fragmented data","Patient and disease data are fragmented; a national bio-data council is proposed."],
    ["Regulatory time","Regulatory timelines average about 900 days against roughly 500 in peer countries."],
    ["Researchers","About 259 researchers per million people, against a gross expenditure on research and development of 0.84% of GDP in 2023-24, projected at 0.90% for 2025-26."]
  ];
  const gb=$("#roadmapGaps");
  if(!gb.dataset.done){ gb.dataset.done=1;
    gb.innerHTML = gaps.map(g=>`<div class="callout w"><div class="ch">${esc(g[0])}</div>${esc(g[1])}</div>`).join("")
      + `<div class="tiny" style="grid-column:1/-1">Sources: ${srcShort("niti26")} and ${srcShort("dstrd")}.
         Every one of these appears somewhere in the model: imported inputs as the DNA wait and the supply
         dial, scale-up as build automation, data as the data index, regulation inside the conversion from a
         validated design to a product, and researchers nowhere at all, which is the model's largest
         omission.</div>`;
  }
}

/* =====================================================================
   GEOPOLITICS
   ===================================================================== */
let tlFilter="all";
function renderGeo(){
  // import bars
  const rows = TRADE.instruments2025.filter(r=>r.total>40).map(r=>({
    label:r.label.length>34?r.label.slice(0,33)+"…":r.label,
    v:r.total, color:C.brandMid, split:r.china/100, splitColor:C.brandDeep,
    right:"$"+fmt(r.total,0)+"mn · "+r.china.toFixed(1)+"% CN",
    title:"$"+fmt(r.total,1)+"mn total", splitTitle:"China: "+r.china.toFixed(1)+"%"
  })).sort((a,b)=>b.v-a.v);
  $("#importBars").innerHTML = barChart({w:540,rh:25,lw:215,rows});

  // instrument origin donuts
  const colsP=[C.brand,C.teal,C.sand,C.slate,"#8B3F5B","#D8CFD3"];
  $("#msDonut").innerHTML = donut(TRADE.msPartners2025.map((p,i)=>({name:p.p,v:p.v,color:colsP[i]})),
    {big:"$117mn",small:"2025 imports"},170);
  $("#msLegend").innerHTML = TRADE.msPartners2025.map((p,i)=>`<div class="kv" style="padding:3px 0"><span class="k"><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${colsP[i]};margin-right:5px"></i>${p.p}</span><span class="v">${(p.v/116.5*100).toFixed(0)}%</span></div>`).join("");
  $("#emDonut").innerHTML = donut(TRADE.emPartners2025.map((p,i)=>({name:p.p,v:p.v,color:colsP[i]})),
    {big:"$52mn",small:"2025 imports"},170);
  $("#emLegend").innerHTML = TRADE.emPartners2025.map((p,i)=>`<div class="kv" style="padding:3px 0"><span class="k"><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${colsP[i]};margin-right:5px"></i>${p.p}</span><span class="v">${(p.v/52*100).toFixed(0)}%</span></div>`).join("");

  // dual axis trade charts
  const dual=(d,id)=>{
    const maxT=Math.max(...d.total)*1.1;
    const pts1=d.years.map((y,i)=>[y,d.total[i]]);
    const pts2=d.years.map((y,i)=>[y,d.chinaPct[i]/100*maxT]);
    $(id).innerHTML = lineChart({w:300,h:190,series:[
      {points:pts1,color:C.brand,w:2.2,dots:true,area:true},
      {points:pts2,color:C.teal,w:2,dots:true,dash:"4 3"}],
      y0:0,y1:maxT,yFmt:v=>"$"+fmt(v,0),xTicks:[d.years[0],d.years[3],d.years.at(-1)],ml:44,mr:34})
      .replace("</svg>", d.chinaPct.map((v,i)=>"").join("")+"</svg>");
    // right-hand axis labels for the share line
    const svg=$(id).querySelector("svg");
    [0,25,50,75,100].forEach(sh=>{
      const yv=sh/100*maxT;
      const y=14+(190-14-28)-(yv/maxT)*(190-14-28);
      const t=document.createElementNS("http://www.w3.org/2000/svg","text");
      t.setAttribute("x",300-30); t.setAttribute("y",(y+3).toFixed(1));
      t.setAttribute("style","font-size:9.4px;fill:#3F7F80"); t.textContent=sh+"%";
      svg.appendChild(t);
    });
  };
  dual(TRADE.enzymes,"#enzChart"); dual(TRADE.nucleic,"#nucChart");

  // timeline
  const kinds=[["all","Everything"],["india","India"],["control","United States controls"],["china","China"],["ai","Model access"]];
  const fb=$("#tlFilter");
  if(!fb.dataset.done){ fb.dataset.done=1;
    kinds.forEach(([k,l])=>{ const b=el("button",null,esc(l)); b.onclick=()=>{tlFilter=k;renderGeo();}; fb.appendChild(b); }); }
  $$("#tlFilter button").forEach((b,i)=>b.setAttribute("aria-pressed",String(kinds[i][0]===tlFilter)));
  const pillCls={india:"t",control:"r",china:"s",ai:"n"};
  $("#timeline").innerHTML = TIMELINE.filter(t=>tlFilter==="all"||t.k===tlFilter).map(t=>
    `<div class="step" style="margin-top:14px"><div class="sh">${esc(t.d)}</div>
      <h3 style="margin-bottom:4px">${esc(t.t)} <span class="pill ${pillCls[t.k]||"n"}" style="margin-left:5px">${t.k==="control"?"US control":t.k==="ai"?"access":t.k}</span></h3>
      <p style="font-size:12.7px;color:var(--ink2);margin-bottom:4px">${esc(t.b)}</p>
      <div class="tiny">${srcShort(t.s)}</div></div>`).join("");

  // geo controls (mirrors of the lab dials)
  const gc=$("#geoControls");
  if(!gc.dataset.done){
    gc.dataset.done=1;
    gc.innerHTML = ["chinaShare","shock","substitution","offshore"].map(sliderHTML).join("").replace(/id="c-/g,'id="gc-').replace(/id="o-/g,'id="go-')
      + `<label class="switch" style="margin-top:4px"><input type="checkbox" id="gOffBlock"><span>Block sample export</span></label>
         <div class="hint">Restrictions on moving biological samples or sequence data abroad. The model then sends all measurement into the domestic queue.</div>`;
    ["chinaShare","shock","substitution","offshore"].forEach(k=>{
      $("#gc-"+k).oninput=e=>{ P[k]=+e.target.value; buildControls(true); renderAll(); };
    });
    $("#gOffBlock").onchange=e=>{ ST.offshoreBlocked=e.target.checked; buildControls(true); renderAll(); };
  }
  ["chinaShare","shock","substitution","offshore"].forEach(k=>{
    const i=$("#gc-"+k); if(i){ i.value=P[k]; i.style.setProperty("--pct",((P[k]-PARAMS[k].min)/(PARAMS[k].max-PARAMS[k].min)*100)+"%"); }
    const o=$("#go-"+k); if(o) o.textContent=fmtCtl(k,P[k]);
  });
  $("#gOffBlock").checked = ST.offshoreBlocked;

  const baseQ=Object.assign({},P,{shock:0}); const baseOut=runModel(baseQ,{tier:ST.tier,offshoreBlocked:false});
  const o=OUT;
  $("#geoHeadline").innerHTML = P.shock===0 && !ST.offshoreBlocked
    ? `With no interruption, the cycle runs in <b>${o.T.toFixed(0)} days</b> at <b>${usd(o.cost.design)}</b> a working design. Move the interruption dial to see what a restriction would cost.`
    : `Under this interruption the cycle runs in <b>${o.T.toFixed(0)} days</b> against ${baseOut.T.toFixed(0)} without it,
       and a working design costs <b>${usd(o.cost.design)}</b> against ${usd(baseOut.cost.design)}, a rise of
       <b>${pct(o.cost.design/baseOut.cost.design-1,0)}</b>.`;
  $("#geoDetail").innerHTML = `
    <div class="kv"><span class="k">Input supply getting through</span><span class="v">${pct(o.avail,0)}</span></div>
    <div class="kv"><span class="k">Assembly time</span><span class="v">${days(o.assembly)} (from ${days(baseOut.assembly)})</span></div>
    <div class="kv"><span class="k">Share of attempts that work</span><span class="v">${pct(o.hit,2)} (from ${pct(baseOut.hit,2)})</span></div>
    <div class="kv"><span class="k">Validated designs a year</span><span class="v">${fmt(o.designsPerYear,0)} (from ${fmt(baseOut.designsPerYear,0)})</span></div>
    <div class="kv"><span class="k">Cost per working design</span><span class="v">${usd(o.cost.design)} (from ${usd(baseOut.cost.design)})</span></div>`;
  $("#geoAsym").innerHTML = `The two dependencies do not work the same way. Input dependence shows up inside a
    quarter, because enzymes and nucleotides are consumables bought in small lots and held in small
    quantities, so a licensing requirement is felt almost immediately in a laboratory's work. Instrument
    dependence shows up over years, because a microscope or a mass spectrometer is a capital purchase with a
    long procurement cycle, so a control measure changes what a laboratory can plan rather than what it can
    do this month. A policy response that treats the two as the same problem will get the timing wrong in
    both directions: buffer stock and second suppliers are the answer on one side, and procurement planning
    with a longer horizon on the other.`;

  // concentration table
  const ct=[
    ["Nucleic acids and heterocyclics (HS 293499)","China",TRADE.nucleic.chinaPct.at(-2)+"%","$"+fmt(TRADE.nucleic.total.at(-2),0)+"mn","Consumable, bought in small lots"],
    ["Enzymes (HS 3507)","China",TRADE.enzymes.chinaPct.at(-2)+"%","$"+fmt(TRADE.enzymes.total.at(-2),0)+"mn","Consumable, bought in small lots"],
    ["Mass spectrometers (HS 902781)","Singapore and Germany","85%","$117mn","Capital, long procurement"],
    ["Electron microscopes (HS 901210)","Germany, Singapore and the Czech Republic","59%","$52mn","Capital, long procurement"]
  ];
  $("#concTable").innerHTML=`<thead><tr><th>Line</th><th>Main origin</th><th class="n">Share</th><th class="n">2025 imports</th><th>Type</th></tr></thead><tbody>`+
    ct.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td class="n">${r[2]}</td><td class="n">${r[3]}</td><td>${esc(r[4])}</td></tr>`).join("")+`</tbody>`;
}

/* =====================================================================
   PATHWAYS
   ===================================================================== */
function renderPath(){
  const o=OUT, r=REQOUT, cl=classify(o,r);
  const tagLabel={slow:"long cycle","build-bound":"build is the constraint","queue-bound":"reading is the constraint",
    "low-yield":"low hit rate","input-shock":"inputs interrupted","closed-loop":"loop closes quickly"};
  $("#pathTags").innerHTML = (cl.tags.length?cl.tags:["balanced"]).map(t=>
    `<span class="pill ${t==="closed-loop"?"g":t==="input-shock"||t==="slow"?"r":"s"}">${esc(tagLabel[t]||t)}</span>`).join("")
    + `<span class="pill n">${o.T.toFixed(0)} days a cycle</span><span class="pill n">${pct(o.hit,1)} hit rate</span>`;
  $("#pathTitle").textContent = cl.title;
  $("#pathBody").innerHTML = `<p>${esc(cl.body)}</p>
    <p>In numbers: ${fmt(P.projects)} projects each get ${o.cycles.toFixed(1)} attempts a year, of which
    ${pct(o.hit,1)} work, so the country produces about <b>${fmt(o.designsPerYear,0)} validated designs a
    year</b> at ${usd(o.cost.design)} each. A single project waits about
    ${(o.daysToDesign/30.4).toFixed(1)} months for its first working design. Against the flow implied by the
    2047 target, this is ${pct(r.ratio,0)}.</p>
    <p>${cl.saturated.length
      ? "Instruments at or near full: "+cl.saturated.join(" and ")+". Those are where the queue is, and the recommendations on the right start there."
      : "No instrument class is congested at these settings, so the remaining time is work rather than waiting."}</p>`;

  // funnel
  const steps=[["Cycles started",100,C.slate],["Builds that come out right",100*Math.sqrt(o.avail),C.brandMid],
    ["Designs that work",100*o.hit,C.brand],["Designs that become products",100*o.hit*RQ.commercialRate,C.teal]];
  $("#funnelChart").innerHTML = barChart({w:520,rh:30,lw:200,max:100,
    rows:steps.map(s=>({label:s[0],v:Math.max(s[1],0.25),color:s[2],
      right:s[1]<1?s[1].toFixed(2):s[1].toFixed(1),title:s[1].toFixed(2)+" of every 100 cycles"}))});
  $("#funnelNote").innerHTML = `Out of 100 attempts, about ${(100*o.hit).toFixed(1)} produce a working design
    and about ${(100*o.hit*RQ.commercialRate).toFixed(2)} eventually reach the market at the conversion rate
    set on the economics tab. The step from a working design to a product is the one the model handles least
    well, because scale-up and regulation sit outside the loop; the roadmap's figure of roughly 900 days for
    regulatory clearance is part of what that step contains.`;

  // comparison
  const scen=[0,1,2,3,4].map(i=>{
    const pr=PRESETS[i]; const q={}; Object.keys(PARAMS).forEach(k=>q[k]=PARAMS[k].v);
    Object.assign(q,pr.p);
    const s={tier:1,offshoreBlocked:false}; Object.assign(s,pr.s||{});
    const a=runModel(q,s); const rr=runRequirement(RQ,a.designsPerYear);
    return {n:pr.n,a,rr};
  });
  $("#pathCompare").innerHTML=`<thead><tr><th>Scenario</th><th class="n">Cycle, days</th><th class="n">Build</th>
    <th class="n">Test</th><th class="n">Hit rate</th><th class="n">Designs a year</th><th class="n">$ per design</th>
    <th class="n">Share of the requirement</th></tr></thead><tbody>`+
    scen.map(s=>`<tr><td>${esc(s.n)}</td><td class="n">${s.a.T.toFixed(0)}</td><td class="n">${s.a.build.toFixed(0)}</td>
      <td class="n">${s.a.test.days.toFixed(0)}</td><td class="n">${pct(s.a.hit,1)}</td>
      <td class="n">${fmt(s.a.designsPerYear,0)}</td><td class="n">${fmt(s.a.cost.design,0)}</td>
      <td class="n">${pct(s.rr.ratio,0)}</td></tr>`).join("")+
    `<tr style="background:var(--brand-soft)"><td><b>Current settings</b></td><td class="n"><b>${o.T.toFixed(0)}</b></td>
      <td class="n">${o.build.toFixed(0)}</td><td class="n">${o.test.days.toFixed(0)}</td><td class="n">${pct(o.hit,1)}</td>
      <td class="n"><b>${fmt(o.designsPerYear,0)}</b></td><td class="n">${fmt(o.cost.design,0)}</td>
      <td class="n">${pct(r.ratio,0)}</td></tr></tbody>`;

  // recommendations
  const all=recommend(o,r,P,ST);
  const on=all.slice(0,6), rest=all.slice(6);
  $("#recs").innerHTML = (on.length ? on.map((x,i)=>`<div class="rec">
      <div class="rh"><h4>${i+1}. ${esc(x.h)}</h4><span class="pill ${x.w>=8?"r":x.w>=6?"s":"n"}">${x.w>=8?"first":x.w>=6?"next":"worth doing"}</span></div>
      <p>${esc(x.b)}</p>
      <div class="why">${esc(x.why)} · ${srcShort(x.src)}</div></div>`).join("")
    : `<div class="callout g">Nothing triggers at these settings. Every rule in the set is below its
       threshold, which happens when the loop is already fast, inputs are secure and instruments are not
       congested.</div>`)
    + (rest.length ? `<div class="callout q" style="margin-top:11px"><div class="ch">Also triggered, lower down the order</div>`
       + rest.map(x=>`<div style="margin-bottom:5px"><b>${esc(x.h)}</b><div class="tiny">${esc(x.why)}</div></div>`).join("")
       + `</div>` : "");
  const allRules = recommend(o,r,P,ST);
  const offRules = (()=>{
    // run the rule set with everything forced on to list the full set, then subtract
    const names=new Set(allRules.map(x=>x.h));
    const probe=[];
    const variants=[
      [{access:0.2},{}],[{nCryo:2},{}],[{openDays:200},{}],[{domShare:0.05},{}],
      [{chinaShare:0.9,substitution:0.1},{}],[{automation:0.1},{}],[{dataIndex:0.5},{}],
      [{hitBase:0.01},{tier:0}],[{},{offshoreBlocked:true}],[{predShare:0.1,nCryo:2},{}],
      [{projects:3000},{}],[{projects:50,nCryo:40,access:1},{}]
    ];
    variants.forEach(([pp,ss])=>{
      const q=Object.assign({},P,pp); const s=Object.assign({},ST,ss);
      const a=runModel(q,s); const rr=runRequirement(RQ,a.designsPerYear);
      recommend(a,rr,q,s).forEach(x=>{ if(!names.has(x.h) && !probe.some(y=>y.h===x.h)) probe.push(x); });
    });
    return probe;
  })();
  $("#recsOff").innerHTML = offRules.length ? offRules.map(x=>`<div class="rec off">
      <h4>${esc(x.h)}</h4><div class="why">${esc(x.why)}</div></div>`).join("")
    : `<div class="tiny">Every rule in the set has triggered at these settings.</div>`;
}

/* =====================================================================
   SOURCES AND GLOSSARY
   ===================================================================== */
function renderSources(){
  const t=$("#factTable"); if(t.dataset.done) return; t.dataset.done=1;
  const rows=[];
  Object.keys(FACTS).forEach(k=>{ const f=FACTS[k];
    rows.push(`<tr><td>${esc(f.n?f.n.split(";")[0]:"")||""}</td></tr>`); });
  t.innerHTML=`<thead><tr><th>Figure</th><th class="n">Value</th><th class="n">Year</th><th>Source</th></tr></thead><tbody>`+
    Object.keys(FACTS).map(k=>{ const f=FACTS[k];
      const label={bioecon25:"India's bioeconomy",bioecon24:"India's bioeconomy, previous year",
        gdpshare25:"Bioeconomy share of GDP",target2030:"Projection for 2030",target2035:"Projection for 2035",
        target2047:"Projection for 2047",growthFund:"Proposed BioEconomy Growth Fund",
        regTimeline:"Average regulatory timeline",startups:"Biotechnology startups",
        bioenablers:"Shared bio-enabler facilities",biofoundries:"Biofoundries in the national network",
        bioaiLoI:"Letters of intent for Bio-AI hubs",bioaiHubs:"Bio-AI hubs recommended",
        gpus:"Subsidised GPUs on the IndiaAI portal",gpuPrice:"Price per GPU-hour",
        gerd:"Gross expenditure on research and development",genomes:"GenomeIndia genomes sequenced",
        variants:"Variants catalogued in GI-DB",ukbb:"UK Biobank, for comparison",
        cryoFacilities:"National cryo-EM facilities",pdbTotal:"Experimental protein structures",
        afdbTotal:"Predicted protein structures",emShare25:"Electron microscopy share of new structures",
        hgpCost:"Human Genome Project cost",genomeCost:"Production cost per genome, 2022"}[k]||k;
      return `<tr><td><b>${esc(label)}</b>${f.n?`<div class="tiny">${esc(f.n)}</div>`:""}</td>
        <td class="n">${typeof f.v==="number"?fmt(f.v, f.v%1?1:0):f.v} ${esc(f.u)}</td>
        <td class="n">${f.y}</td><td class="tiny">${srcShort(f.s)}</td></tr>`; }).join("")+
    `<tr><td><b>India's imports of enzymes, nucleic acids and instruments</b><div class="tiny">${esc(TRADE.note)}</div></td>
      <td class="n">see the geopolitics tab</td><td class="n">2020-2026</td><td class="tiny">${srcShort("dgcis")}</td></tr>
     <tr><td><b>Protein structures released each year, by method</b><div class="tiny">${esc(PDBM.note)}</div></td>
      <td class="n">see the reading tab</td><td class="n">1976-2026</td><td class="tiny">${srcShort("pdb")}</td></tr>
     <tr><td><b>Cost of sequencing one human genome</b><div class="tiny">${esc(SEQCOST.note)}</div></td>
      <td class="n">see the reading tab</td><td class="n">2001-2022</td><td class="tiny">${srcShort("nhgri")}</td></tr>
     </tbody>`;
  $("#srcList").innerHTML = Object.keys(SRC).map(k=>`<div class="srcitem">
    <div class="st"><a href="${SRC[k].u}" target="_blank" rel="noopener">${esc(SRC[k].t)}</a></div>
    <div class="sd mono">${esc(SRC[k].u)}</div></div>`).join("");
  $("#glossary").innerHTML = GLOSSARY.map(g=>`<div class="kv"><span class="k"><b>${esc(g[0])}</b><br>
    <span class="tiny">${esc(g[1])}</span></span></div>`).join("");
}

/* =====================================================================
   the loop tab's stage table
   ===================================================================== */
function renderCycleTable(){
  const t=$("#stageTable"); if(t.dataset.done) return; t.dataset.done=1;
  const rows=[
    ["Design","Propose a sequence, a structure or a gene circuit","Structure prediction, design tools, broad life-science models, compute",
     "38,231 subsidised GPUs at ₹65 an hour; 15 Bio-AI hubs recommended","Indian training data; eligibility for frontier models","The fastest step in India"],
    ["Build","Synthesise and assemble DNA, put it into a cell, evolve it further","DNA synthesis, assembly enzymes, competent cells, automation, screening instruments",
     "21 shared bio-enabler facilities announced; six biofoundries","Custom DNA and enzymes imported; small automated capacity","Slowed by waiting for material"],
    ["Test","Confirm the DNA, measure the proteins and metabolites, find the shape","Sequencers, LC-MS, cryo-EM, crystallography, NMR",
     "GenomeIndia and the Indian Biological Data Centre; about seven cryo-EM facilities","Few high-end instruments; limited booking access for firms","Slowed by queueing"],
    ["Learn","Interpret the measurements and decide the next design","Data systems, analysis pipelines, linked datasets",
     "IBDC as a national repository; experience from INSACOG","Datasets small and unlinked to outcomes","Quick once the data arrives"]
  ];
  t.innerHTML=`<thead><tr><th>Stage</th><th>What happens</th><th>What it needs</th><th>What India has</th><th>Main gap</th><th>In the model</th></tr></thead><tbody>`+
    rows.map(r=>`<tr><td><b>${r[0]}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td>
      <td style="color:var(--brand-deep)">${esc(r[4])}</td><td class="tiny">${esc(r[5])}</td></tr>`).join("")+`</tbody>`;
}

/* =====================================================================
   orchestration
   ===================================================================== */
function renderAll(){
  OUT = runModel(P, ST);
  REQOUT = runRequirement(RQ, OUT.designsPerYear);
  if(active==="start"){ renderFive(); renderTabGuide(); renderSummary(); }
  if(active==="write"){ renderDna(); renderAssembly(); renderSdn(); renderDirected(); $("#enzShareInline").textContent=TRADE.enzymes.chinaPct.at(-2)+"%"; }
  if(active==="read"){ renderOmics(); renderStruct(); renderReadCharts(); }
  if(active==="compute"){ renderDesignTasks(); renderReadCharts(); }
  if(active==="cycle"){ renderCycleTable(); renderLab(); }
  if(active==="lab"){ buildControls(); renderLab(); }
  if(active==="derive"){ renderDerivation(); }
  if(active==="econ"){ renderLab(); renderEcon(); }
  if(active==="geo"){ renderGeo(); }
  if(active==="path"){ renderPath(); }
  if(active==="src"){ renderSources(); }
}

function initSim(){
  SIM = makeSim($("#simCanvas"), ()=>P, ()=>ST);
  SIM.reset();
  $("#simRun").onclick=()=>{ const r=SIM.toggle(); $("#simRun").textContent=r?"Pause":"Run"; $("#simRun").classList.toggle("p",!r); };
  $("#simReset").onclick=()=>{ SIM.reset(); };
  $("#simSpeed").oninput=e=>SIM.setSpeed(+e.target.value);
  setInterval(()=>{ if(!SIM) return; const s=SIM.stats();
    $("#simStats").textContent = s.cycle ? `day ${s.t.toFixed(0)} · observed cycle ${s.cycle.toFixed(1)} days · ${s.validated} validated`
      : `day ${s.t.toFixed(0)} · warming up`; }, 500);
}

/* scroll-to nav on the writing and reading tabs */
function buildScrollNav(id, items){
  const box=$(id); if(!box || box.dataset.done) return; box.dataset.done=1;
  items.forEach(([sel,label])=>{
    const b=el("button",null,esc(label));
    b.onclick=()=>{ const t=$(sel); if(t) t.scrollIntoView({behavior:"smooth",block:"start"}); };
    box.appendChild(b);
  });
}

window.addEventListener("DOMContentLoaded",()=>{
  buildTabs();
  buildControls();
  buildScrollNav("#writeNav",[["#w-central","From DNA to a protein"],["#w-assembly","DNA assembly"],
    ["#w-editing","Editing genes"],["#w-evolution","Directed evolution"]]);
  buildScrollNav("#readNav",[["#r-seq","Sequencing"],["#r-omics","Omics"],["#r-struct","Structural biology"]]);
  $("#dnaNext").onclick=()=>{ dnaStep=(dnaStep+1)%4; renderDna(); };
  $("#dnaPrev").onclick=()=>{ dnaStep=Math.max(0,dnaStep-1); renderDna(); };
  ["deLib","deScreen","deRounds"].forEach(k=>{ const i=$("#"+k); i.oninput=()=>{ 
    i.style.setProperty("--pct",((i.value-i.min)/(i.max-i.min)*100)+"%"); renderDirected(); }; });
  $("#learnRate").oninput=e=>{ e.target.style.setProperty("--pct",(e.target.value/35*100)+"%"); renderEcon(); };
  renderPresets();
  initSim();
  const h=location.hash.slice(1);
  show(TABS.some(t=>t.id===h)?h:"start");
  window.addEventListener("resize",()=>{ if(SIM) SIM.redraw(); renderAll(); });
});
