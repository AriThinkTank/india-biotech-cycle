/* =====================================================================
   model.js — the design-build-test-learn cycle model.

   The whole model is in this one file, written out in the open. Every
   number below is either read off a published source (marked SRC) or
   set as a planning assumption that the reader can change on screen
   (marked ASSUMPTION). The derivation tab walks through each one.
   ===================================================================== */

const PARAMS = {
  /* ---- Build: where custom DNA comes from ---- */
  domShare:{v:0.10,min:0,max:1,step:0.01,unit:"share",
    label:"DNA made in India",
    hint:"Share of custom DNA a project gets from an Indian supplier or its own benchtop machine, rather than ordering from abroad.",
    basis:"ASSUMPTION. The explainer records that most custom DNA used in Indian laboratories is ordered from abroad, and that benchtop machines started reaching India through distributors only in 2026. A starting value of 0.10 reflects that."},
  leadImport:{v:21,min:5,max:60,step:1,unit:"days",
    label:"Wait for imported DNA",
    hint:"Days from placing an order abroad to the DNA arriving on the bench, customs included.",
    basis:"ASSUMPTION inside a sourced range. The explainer says imported custom DNA takes days or weeks. 21 days sits in the middle of that."},
  leadDom:{v:2,min:1,max:10,step:1,unit:"days",
    label:"Wait for DNA made in India",
    hint:"Days for the same DNA from a domestic supplier or an in-house machine.",
    basis:"ASSUMPTION. Enzymatic benchtop synthesis runs overnight, so a two-day turnaround including checking is reasonable."},
  asmManual:{v:12,min:4,max:30,step:1,unit:"days",
    label:"Assembly by hand",
    hint:"Days to join DNA pieces, transform cells and confirm the construct, done manually.",
    basis:"ASSUMPTION anchored on the explainer, which notes that Golden Gate and Gibson assembly turn weeks of work into a day. Twelve days represents the older, slower route."},
  automation:{v:0.20,min:0,max:1,step:0.01,unit:"share",
    label:"Automation of building",
    hint:"0 is all by hand. 1 is a biofoundry that runs the build and the checking with robots.",
    basis:"ASSUMPTION. India has six biofoundries in its national network and 21 shared bio-enabler facilities announced, so most building is still manual."},

  /* ---- Build: the input supply ---- */
  chinaShare:{v:0.65,min:0,max:1,step:0.01,unit:"share",
    label:"China's share of inputs",
    hint:"Share of India's imported enzymes and nucleic acids that comes from China, by value.",
    basis:"SRC. DGCI&S import data for 2025: China supplied 56.2% of enzyme imports (HS 3507) and 68.3% of nucleic-acid imports (HS 293499). Weighted by import value the two come to 65%."},
  shock:{v:0,min:0,max:1,step:0.01,unit:"severity",
    label:"Interruption to that supply",
    hint:"0 is business as usual. 1 is a complete stop to the Chinese share, from an export restriction, a licensing requirement or a shipping failure.",
    basis:"SCENARIO DIAL. It carries no probability. It answers what a stoppage of a given depth would do."},
  substitution:{v:0.5,min:0,max:1,step:0.01,unit:"share",
    label:"How much can be replaced",
    hint:"Share of the lost supply that another source can cover inside the same cycle.",
    basis:"ASSUMPTION. Denmark, Germany and the United States already supply part of India's enzymes, so some replacement is available, at a price. Half is a middle value."},

  /* ---- Test: instruments ---- */
  projects:{v:400,min:50,max:3000,step:10,unit:"projects",
    label:"Projects running at once",
    hint:"Active design-build-test projects across the country that need instrument time.",
    basis:"ASSUMPTION. India reports 11,855 biotechnology startups, but only a small part of that number runs a full engineering-biology loop needing sequencers, mass spectrometers and structures. 400 is a planning figure, and it matters a great deal, so it is worth moving."},
  nSeq:{v:120,min:10,max:600,step:5,unit:"instruments",
    label:"Sequencers in the shared pool",
    hint:"Short-read and long-read sequencers available for this population of projects.",
    basis:"ASSUMPTION. No public inventory of India's installed sequencers exists. 120 is a working figure; the model shows that sequencing is not the binding constraint at any plausible value."},
  nMS:{v:60,min:5,max:400,step:5,unit:"instruments",
    label:"Mass spectrometers",
    hint:"LC-MS instruments for proteomics and metabolomics.",
    basis:"ASSUMPTION. India imported $116.5mn of mass spectrometers in 2025, so the installed base is substantial but unlisted."},
  nCryo:{v:7,min:1,max:60,step:1,unit:"facilities",
    label:"Cryo-EM facilities",
    hint:"High-end cryo-electron microscopes open to outside users.",
    basis:"SRC. The explainer counts about seven national facilities: NCBS-inStem, IISc, RCB, IIT Bombay, IIT Kanpur, IIT Madras and the Bose Institute."},
  openDays:{v:250,min:120,max:340,step:5,unit:"days/year",
    label:"Days an instrument runs",
    hint:"Working days per year each instrument is actually available, after maintenance and downtime.",
    basis:"ASSUMPTION. 250 is a single-shift working year. Running two shifts pushes this towards 330 and is the cheapest way to add capacity."},
  access:{v:0.35,min:0.05,max:1,step:0.01,unit:"share",
    label:"Share of time outside users can book",
    hint:"How much of an instrument's time is open to projects from other institutions and from firms, rather than reserved for the host.",
    basis:"ASSUMPTION. The explainer records that India has no national booking system for firms, so this share is low. It is the one dial that costs nothing in capital."},
  predShare:{v:0.30,min:0,max:1,step:0.01,unit:"share",
    label:"Structures taken from prediction",
    hint:"Share of structural questions answered by a predicted model instead of an experiment.",
    basis:"ASSUMPTION built on the explainer: prediction now often provides a first model that experiments confirm or correct. Each unit of prediction removes 0.6 units of experimental demand, because confirmation work remains."},
  offshore:{v:0.15,min:0,max:0.9,step:0.01,unit:"share",
    label:"Measurement sent abroad",
    hint:"Share of sequencing, mass spectrometry and structural work sent to a service provider in another country. It saves time when domestic instruments are congested and costs time when they are not.",
    basis:"ASSUMPTION. Indian groups already use facilities abroad, which the explainer notes for synchrotron work."},
  offshoreDays:{v:18,min:5,max:60,step:1,unit:"days",
    label:"Turnaround for work sent abroad",
    hint:"Days from shipping a sample to receiving the data.",
    basis:"ASSUMPTION. Shipping biological samples, clearing them at both ends and queueing at the provider."},

  /* ---- Design ---- */
  dataIndex:{v:1,min:0.2,max:30,step:0.1,unit:"× today",
    label:"Indian biological data",
    hint:"Volume of Indian sequencing, omics and structural data available for training and for checking designs, as a multiple of the 2026 position.",
    basis:"SRC for the starting point: 10,074 GenomeIndia genomes and 136 million catalogued variants. The NITI Aayog roadmap proposes expanding the reference set to 50,000 and then 100,000 people, which is the 5× to 10× region of this dial."},
  hitBase:{v:0.05,min:0.005,max:0.4,step:0.005,unit:"per cycle",
    label:"Designs that work, per cycle",
    hint:"Probability that one pass through the loop produces a design that does what was wanted.",
    basis:"ASSUMPTION. The explainer says a fraction of designs work. Published success rates for designed protein binders run from under one per cent to the low tens of per cent, so 5% is a middle starting value."}
};

/* Model-access tiers: design time in days, and a multiplier on the hit rate. */
const TIERS = [
  {k:"none", label:"Local tools only", days:10, mult:1.00,
   note:"Open databases and standard software, with no access to a frontier life-science model."},
  {k:"open", label:"Open models", days:7, mult:1.40,
   note:"Open-weight structure prediction and design tools, run on Indian compute."},
  {k:"frontier", label:"Frontier access", days:4, mult:1.90,
   note:"A frontier life-science model under a trusted-access programme, with the screening and eligibility terms that come with it."}
];

/* Instrument classes. ts is instrument-days per job; intensity is jobs per
   cycle; rate is the cost of one instrument-day in US dollars. */
const INSTR = [
  {k:"seq", name:"Sequencing", ts:1.5, intensity:1.00, rate:300, countKey:"nSeq",
   basis:"Every cycle checks that the assembled DNA is correct, so intensity is 1. A run plus library preparation and basecalling occupies about a day and a half."},
  {k:"ms", name:"Mass spectrometry", ts:1.0, intensity:0.50, rate:450, countKey:"nMS",
   basis:"Protein or metabolite measurement is needed on about half of cycles, and a sample set takes about a day."},
  {k:"cryo", name:"Structure determination", ts:4.0, intensity:0.12, rate:2200, countKey:"nCryo",
   basis:"A structure is needed on roughly one cycle in eight, and a cryo-EM session with processing occupies about four instrument-days. The explainer notes a session produces terabytes of data."}
];

const EXP = {
  dataExponent:{v:0.10,
    label:"Exponent on data (α)",
    basis:"ASSUMPTION, chosen to be conservative. Model quality improves with data along a power law with a small exponent, which is the shape reported across machine-learning scaling studies. At α = 0.10, ten times the data raises the hit rate by a factor of 10^0.10 = 1.26. A value of 1 would mean ten times the data gives ten times the hit rate, which no evidence supports."},
  reagentExponent:{v:0.5,
    label:"Exponent on reagent availability",
    basis:"ASSUMPTION. Degraded or substituted reagents lower the share of builds that succeed as well as slowing them. A square root makes the penalty milder than the delay, because a laboratory can often repeat a failed step rather than lose the design."},
  predDisplacement:{v:0.6,
    label:"Experiment displaced per unit of prediction",
    basis:"ASSUMPTION. Prediction removes some experimental demand but not all of it, because a predicted model still has to be checked. Each unit of prediction removes 0.6 units."},
  offshorePremium:{v:2.2,
    label:"Cost premium on work sent abroad",
    basis:"ASSUMPTION. Service pricing abroad, shipping, cold chain and currency together put the cost at about twice the domestic instrument rate."},
  substitutionCostShare:{v:0.6,
    label:"Share of reagent cost exposed to substitution",
    basis:"ASSUMPTION. Not all reagent spending is on the items at risk, so only part of the bill rises when a source is lost."},
  learnDays:{v:5,
    label:"Analysis and decision time",
    basis:"ASSUMPTION. Reading the result, deciding what it means and settling the next design takes about a working week, and automation of data handling cuts up to two days of it."},
  overhead:{v:0.18,
    label:"Overhead on direct cost",
    basis:"ASSUMPTION. Consumables beyond those listed, utilities, institutional charges and failure of whole batches."},
  labourDay:{v:95,
    label:"Skilled labour, $ per project-day",
    basis:"ASSUMPTION. One trained person and a share of a supervisor, at Indian salary levels, including benefits."},
  dnaCostDom:{v:180, label:"DNA cost per cycle, domestic ($)",
    basis:"ASSUMPTION. Once a benchtop machine or a domestic supplier is in place, the marginal cost of the DNA a cycle needs."},
  dnaCostImp:{v:520, label:"DNA cost per cycle, imported ($)",
    basis:"ASSUMPTION. The same DNA ordered abroad, with freight, duty and the premium on small orders."},
  reagentCost:{v:650, label:"Enzymes and reagents per cycle ($)",
    basis:"ASSUMPTION. Polymerases, ligases, competent cells, kits and plasticware for one build and test."}
};

/* ---------------------- the model itself ---------------------- */

function effIntensity(inst, p){
  if(inst.k !== "cryo") return inst.intensity;
  return inst.intensity * (1 - p.predShare * EXP.predDisplacement.v);
}

/* Time the test stage takes, given a candidate cycle length T.
   This is where the feedback sits: a shorter cycle means each project
   comes back to the instruments more often, which lengthens the queue. */
function testStage(T, p, state){
  const cycles = 365 / T;
  const off = state.offshoreBlocked ? 0 : p.offshore;
  let days = 0; const detail = [];
  for(const inst of INSTR){
    const n = p[inst.countKey];
    const capacity = n * p.openDays * p.access;              // instrument-days a year
    const inten = effIntensity(inst, p);
    const demand = p.projects * cycles * inten * inst.ts * (1 - off);
    let rho = capacity <= 0 ? 1 : demand / capacity;
    const saturated = rho >= 0.995;
    rho = Math.min(rho, 0.995);
    const wait = inst.ts * rho / (1 - rho);                   // M/M/1 waiting time
    const contribution = inten * ((1 - off) * (inst.ts + wait) + off * p.offshoreDays);
    days += contribution;
    detail.push({k:inst.k, name:inst.name, rho, wait, demand, capacity,
                 intensity:inten, contribution, saturated, n});
  }
  return {days, detail};
}

function runModel(p, state){
  /* --- build --- */
  const dnaWait = p.domShare * p.leadDom + (1 - p.domShare) * p.leadImport;
  const avail = Math.max(0.15, Math.min(1, 1 - p.chinaShare * p.shock * (1 - p.substitution)));
  const asmBase = p.asmManual - p.automation * (p.asmManual - 1);
  const assembly = asmBase / avail;
  const build = dnaWait + assembly;

  /* --- design and learn --- */
  const tier = TIERS[state.tier];
  const design = tier.days;
  const learn = EXP.learnDays.v - 2 * p.automation;

  /* --- solve for the cycle length ---
     f(T) = fixed + testStage(T) - T is strictly decreasing in T, so one
     bisection finds the single crossing point. No oscillation. */
  const fixed = design + build + learn;
  const f = T => fixed + testStage(T, p, state).days - T;
  let lo = fixed + 1e-9, hi = fixed + 5000;
  for(let i=0;i<120;i++){ const mid=(lo+hi)/2; if(f(mid) > 0) lo = mid; else hi = mid; }
  const T = (lo + hi) / 2;
  const test = testStage(T, p, state);
  const cycles = 365 / T;

  /* --- hit rate --- */
  const hitRaw = p.hitBase * tier.mult
               * Math.pow(p.dataIndex, EXP.dataExponent.v)
               * Math.pow(avail, EXP.reagentExponent.v);
  const hit = Math.max(0.002, Math.min(0.9, hitRaw));

  /* --- throughput --- */
  const designsPerYear = p.projects * cycles * hit;
  const daysToDesign = T / hit;

  /* --- cost of one cycle --- */
  const off = state.offshoreBlocked ? 0 : p.offshore;
  const cDna = p.domShare * EXP.dnaCostDom.v + (1 - p.domShare) * EXP.dnaCostImp.v;
  const cReagent = EXP.reagentCost.v * (1 + EXP.substitutionCostShare.v * (1/avail - 1));
  let cInstr = 0;
  for(const inst of INSTR){
    cInstr += effIntensity(inst,p) * inst.ts * inst.rate *
              ((1 - off) + off * EXP.offshorePremium.v);
  }
  const cLabour = T * EXP.labourDay.v;
  const direct = cDna + cReagent + cInstr + cLabour;
  const costCycle = direct * (1 + EXP.overhead.v);
  const costDesign = costCycle / hit;

  /* --- where the time goes --- */
  const stages = [
    {k:"design", name:"Design", days:design, cls:"sg-d"},
    {k:"build",  name:"Build",  days:build,  cls:"sg-b"},
    {k:"test",   name:"Test",   days:test.days, cls:"sg-t"},
    {k:"learn",  name:"Learn",  days:learn,  cls:"sg-l"}
  ];
  const worst = stages.reduce((a,b)=> b.days > a.days ? b : a);

  return {T, cycles, hit, designsPerYear, daysToDesign, avail, dnaWait, assembly,
          build, design, learn, test, stages, worst, tier,
          cost:{cycle:costCycle, design:costDesign, dna:cDna, reagent:cReagent,
                instr:cInstr, labour:cLabour, direct, overhead:direct*EXP.overhead.v}};
}

/* ---------------- the requirement side of the arithmetic ----------------
   Instead of claiming how much output one validated design creates, this
   runs the question backwards: how many would the published 2047 target
   need, if the target's novel-product part is to be met from designs made
   in India. Every link is a dial. */
const REQ = {
  target2047:{v:2600,unit:"$bn",label:"Bioeconomy in 2047",
    basis:"SRC. NITI Aayog's roadmap, July 2026: $2.6tn, put at 8-10% of an envisaged $30tn GDP."},
  novelShare:{v:0.25,min:0.02,max:0.6,step:0.01,unit:"share",label:"Part that is novel, IP-bearing output",
    basis:"ASSUMPTION. India's bioeconomy today is weighted towards volume: the BioIndustrial segment is the largest single part, and the explainer notes it makes few novel bio-based products. A quarter of 2047 output being novel would be a large change from that position."},
  revPerLine:{v:150,min:20,max:600,step:10,unit:"$mn/year",label:"Revenue per product line at maturity",
    basis:"ASSUMPTION. A successful industrial enzyme, a biosimilar or a bio-based chemical at national scale. Moving this dial shows how much the answer depends on whether India makes many mid-sized products or a few large ones."},
  commercialRate:{v:0.10,min:0.01,max:0.5,step:0.01,unit:"share",label:"Validated designs that become products",
    basis:"ASSUMPTION. A design that works at the bench still has to pass scale-up, regulation and the market. The roadmap's 900-day average regulatory timeline is part of why this number is small."},
  years:{v:22,label:"Years from 2025 to 2047"}
};

function runRequirement(req, designsPerYear){
  const novelOutput = req.target2047 * req.novelShare * 1000;      // $mn a year
  const lines = novelOutput / req.revPerLine;
  const designsNeeded = lines / req.commercialRate;
  const perYear = designsNeeded / req.years;
  const ratio = designsPerYear > 0 ? designsPerYear / perYear : 0;
  return {novelOutput, lines, designsNeeded, perYear, ratio};
}

/* growth arithmetic for the path chart */
function cagr(from, to, years){ return Math.pow(to/from, 1/years) - 1; }

/* ---------------- named pathways ----------------
   The combination of settings is sorted into one of these, so the reader
   gets a description in words alongside the numbers. */
function classify(out, req){
  const share = s => s.days / out.T;
  const qShare = share(out.stages[2]);
  const bShare = share(out.stages[1]);
  const satur = out.test.detail.filter(d=>d.rho>0.9).map(d=>d.name);
  const fast = out.T < 35;
  const list = [];

  if(out.T > 90) list.push("slow");
  if(bShare > 0.38) list.push("build-bound");
  if(qShare > 0.38) list.push("queue-bound");
  if(out.hit < 0.04) list.push("low-yield");
  if(out.avail < 0.8) list.push("input-shock");
  if(fast && out.hit >= 0.08) list.push("closed-loop");

  let id="mixed", title="A cycle with no single bottleneck",
      body="No stage takes more than about a third of the cycle, so the next improvement has to come from several places at once rather than from one fix.";
  if(list.includes("closed-loop")){
    id="closed"; title="A loop that closes quickly";
    body="The cycle runs in about "+out.T.toFixed(0)+" days and the hit rate is high enough that a project reaches a working design in "+
      (out.daysToDesign/30.4).toFixed(1)+" months. Building and reading keep pace with designing, which is the arrangement the explainer describes as the working cycle.";
  } else if(list.includes("queue-bound")){
    id="queue"; title="Reading is the constraint";
    body="Waiting for instruments takes "+(qShare*100).toFixed(0)+"% of the cycle"+
      (satur.length? ", with "+satur.join(" and ")+" close to full" : "")+
      ". Designs are ready and builds are finished before there is anywhere to measure them.";
  } else if(list.includes("build-bound")){
    id="build"; title="Building is the constraint";
    body="Getting DNA and assembling it takes "+(bShare*100).toFixed(0)+"% of the cycle. Most of that is waiting for material to arrive rather than work at the bench.";
  } else if(list.includes("low-yield")){
    id="yield"; title="The loop turns, but few designs work";
    body="The cycle is not especially slow, yet only "+(out.hit*100).toFixed(1)+"% of passes produce something that works, so a project needs about "+
      (1/out.hit).toFixed(0)+" passes on average. Speed alone does not fix this; the quality of the design does.";
  } else if(list.includes("input-shock")){
    id="shock"; title="The loop is running on interrupted supply";
    body="Only "+(out.avail*100).toFixed(0)+"% of the usual input supply is getting through, which both slows assembly and lowers the share of builds that succeed.";
  }
  return {id, title, body, tags:list, queueShare:qShare, buildShare:bShare, saturated:satur};
}

/* ---------------- recommendations ----------------
   Each rule is tied to a quantity in the model, so a reader can see why
   it appeared. They follow the direction of the accompanying explainer:
   the slow steps in India are building and reading, not computing. */
function recommend(out, req, p, state){
  const recs = [];
  const qShare = out.stages[2].days / out.T;
  const bShare = out.stages[1].days / out.T;
  const cryo = out.test.detail.find(d=>d.k==="cryo");
  const seq = out.test.detail.find(d=>d.k==="seq");
  const ms = out.test.detail.find(d=>d.k==="ms");

  recs.push({on: p.access < 0.6 && qShare > 0.2, w:9,
    h:"Open instrument time to outside users before buying more instruments",
    b:"At "+(p.access*100).toFixed(0)+"% of instrument time open to outside projects, the queue adds "+
      out.stages[2].days.toFixed(0)+" days to every cycle. Raising that share is a scheduling decision rather than a purchase, and the model moves further on this dial than on almost any other.",
    why:"Triggered because bookable share is below 0.6 while waiting takes more than a fifth of the cycle.",
    src:"bioecoind"});

  recs.push({on: cryo && cryo.rho > 0.85, w:8,
    h:"Treat structure determination as the scarcest shared asset in the country",
    b:"Cryo-EM is running at "+(cryo?cryo.rho*100:0).toFixed(0)+"% of the time open to this pool of projects. Waiting for a session adds about "+
      (cryo?cryo.wait:0).toFixed(0)+" instrument-days to the jobs that need one. With about seven facilities nationally, a common booking queue, published rates and paid night shifts come before new microscopes.",
    why:"Triggered when modelled cryo-EM utilisation passes 0.85.",
    src:"bioecoind"});

  recs.push({on: p.openDays < 300 && qShare > 0.15, w:7,
    h:"Pay for second shifts on instruments already installed",
    b:"Each instrument is assumed to run "+p.openDays+" days a year. Moving towards 330 adds capacity without a capital budget, an import licence or a building. Operating money and trained operators are what it needs.",
    why:"Triggered when instrument operating days are below 300 and queueing matters.",
    src:"niti26"});

  recs.push({on: p.domShare < 0.5 && out.dnaWait > 8, w:8,
    h:"Shorten the wait for custom DNA",
    b:"Waiting for DNA takes "+out.dnaWait.toFixed(0)+" days of each cycle. Domestic synthesis capacity, or benchtop machines with a local supply of consumables, cuts that to days. Customs handling for small, temperature-sensitive research consignments does part of the same work at no capital cost.",
    why:"Triggered when under half of DNA is sourced in India and the wait exceeds 8 days.",
    src:"niti26"});

  recs.push({on: p.chinaShare * (1-p.substitution) > 0.25, w:7,
    h:"Hold buffer stock and qualify second suppliers for enzymes and nucleotides",
    b:"China supplied 56.2% of India's enzyme imports and 68.3% of nucleic-acid imports in 2025. At the current substitution setting, "+
      ((p.chinaShare*(1-p.substitution))*100).toFixed(0)+"% of input supply has no quick alternative. Qualifying a second supplier is slow paperwork done in advance, and cheap compared with a stalled cycle.",
    why:"Triggered when the unsubstitutable share of inputs passes 0.25.",
    src:"dgcis"});

  recs.push({on: p.automation < 0.5, w:6,
    h:"Put automation where the volume is, not where the prestige is",
    b:"Automation of building is set at "+(p.automation*100).toFixed(0)+"%. Automating assembly and checking cuts "+
      (out.assembly - (p.asmManual - 0.85*(p.asmManual-1))).toFixed(0)+
      " days from each cycle at full use, and it only pays where a facility runs many designs rather than a few.",
    why:"Triggered when build automation is below 0.5.",
    src:"biofound"});

  recs.push({on: p.dataIndex < 5, w:7,
    h:"Grow and link Indian biological data, and expect modest returns from each addition",
    b:"The hit rate rises with the volume of Indian data along a power law with a small exponent. Ten times the data lifts the hit rate about 1.26 times at the current exponent. That is worth having and it is not a short cut: the roadmap's proposal to take the reference genome set to 50,000 and then 100,000 people is the relevant step, and linking records to health outcomes is what made comparable collections abroad useful.",
    why:"Triggered when the data index is below 5.",
    src:"niti26"});

  recs.push({on: state.tier < 2 && out.hit < 0.12, w:5,
    h:"Treat eligibility for frontier life-science models as infrastructure",
    b:"Moving from local tools to trusted access to a frontier model raises the hit rate in this model and shortens the design stage. Because access runs through screening and eligibility, the terms matter in the same way an import licence for an instrument does.",
    why:"Triggered when model access is below the frontier tier and the hit rate is under 12%.",
    src:"rosalind"});

  const offCost = (()=>{ if(!state.offshoreBlocked) return 0;
    const open = runModel(p, {tier:state.tier, offshoreBlocked:false});
    return out.T - open.T; })();
  recs.push({on: state.offshoreBlocked && offCost > 1, w:6,
    h:"Keep the route to foreign measurement open while domestic capacity is built",
    b:"With sample export blocked, the cycle is "+offCost.toFixed(0)+" days longer than with it open, because work that was being sent out now joins the domestic queue. Rules on moving biological samples and sequence data abroad should be written with that cost in view, since the alternative is not faster domestic measurement but no measurement.",
    why:"Triggered because the offshore route is switched off and closing it lengthens the cycle.",
    src:"biosecure"});
  recs.push({on: state.offshoreBlocked && offCost <= 1, w:3,
    h:"Sending samples abroad is not buying time at these settings",
    b:"With domestic instruments uncongested, the turnaround on work sent abroad is longer than the domestic queue, so closing that route costs nothing in time and saves the cost premium. The route matters when instruments are full, which is the case at the starting settings and not at these.",
    why:"Triggered because the offshore route is switched off and closing it does not lengthen the cycle.",
    src:"biosecure"});

  recs.push({on: p.predShare < 0.5 && cryo && cryo.rho > 0.8, w:5,
    h:"Use prediction to triage experiments, not to replace them",
    b:"Raising the share of structural questions answered by prediction frees scarce microscope time for the cases that need measurement. Experimental structures are still the reference that predictions are tested against, and the number produced each year keeps rising.",
    why:"Triggered when prediction is used on under half of structural questions while cryo-EM is congested.",
    src:"pdb"});

  recs.push({on: req.ratio < 0.8, w:9,
    h:"Add teams as well as speed",
    b:"At these settings the cycle produces "+out.designsPerYear.toFixed(0)+
      " validated designs a year against about "+req.perYear.toFixed(0)+
      " a year implied by the 2047 target's novel-output share. Cutting cycle time has a limit: with the number of projects fixed, the gap stays open unless the number of groups running full cycles also grows.",
    why:"Triggered when modelled output is under 80% of the implied requirement.",
    src:"niti26"});

  recs.push({on: req.ratio >= 0.8 && req.ratio < 1.5, w:4,
    h:"The implied requirement is within reach at these settings",
    b:"Modelled output covers "+(req.ratio*100).toFixed(0)+"% of the flow implied by the target. The arithmetic is sensitive to the revenue assumed per product line and to the share of designs that become products, so both are worth testing before treating this as settled.",
    why:"Triggered when modelled output is between 80% and 150% of the requirement.",
    src:"niti26"});

  return recs.filter(r=>r.on).sort((a,b)=>b.w-a.w);
}
