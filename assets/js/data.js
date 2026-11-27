/* =====================================================================
   data.js — every figure used anywhere on this site, with its source.
   Each entry carries: value, unit, year, source name, url, note.
   Nothing on the site is hard-coded in the HTML; it is read from here,
   so a reader can check any number against the link beside it.
   ===================================================================== */
const SRC = {
  iber26:{s:"India BioEconomy Report 2026",t:"India BioEconomy Report 2026 (ABLE / BIRAC / DBT)",u:"https://ableindia.in/manage/images/resourceuploads/_IBER%202026_compressed.pdf"},
  niti26:{s:"NITI Aayog roadmap 2026",t:"NITI Aayog, Roadmap for Building India as a Leading BioEconomy Powerhouse by 2035 (July 2026)",u:"https://www.niti.gov.in/sites/default/files/2026-07/Roadmap-for-Building-India-as-a-Leading-Bioeconomy-Powerhouse.pdf"},
  nitipg:{s:"NITI Aayog",t:"NITI Aayog, BioEconomy Roadmap landing page",u:"https://www.niti.gov.in/node/2362"},
  dgcis:{s:"DGCI&S trade data",t:"Directorate General of Commercial Intelligence and Statistics (DGCI&S), India trade by HS commodity and partner",u:"https://tradestat.commerce.gov.in/"},
  bis25:{s:"US BIS rule, Jan 2025",t:"US Bureau of Industry and Security, Controls on Certain Laboratory Equipment and Related Technology to Address Dual Use Concerns About Biotechnology, interim final rule, 16 January 2025",u:"https://www.federalregister.gov/documents/2025/01/16/2025-00723/controls-on-certain-laboratory-equipment-and-related-technology-to-address-dual-use-concerns-about"},
  mofcom48:{s:"MOFCOM Announcement 48",t:"MOFCOM and MOST Announcement No. 48 of 2026, 16 October 2026 (consultation on the technology export catalogue)",u:"http://english.mofcom.gov.cn/News/SpokesmansRemarks/art/2026/art_74bf283f105a4b19a11f7430df3671ae.html"},
  biosecure:{s:"BIOSECURE Act",t:"BIOSECURE Act, enacted as Section 851 of the FY2026 National Defense Authorization Act, 18 December 2025",u:"https://www.lw.com/en/insights/biosecure-act-becomes-law-limiting-grants-with-biotechnology-companies-of-concern"},
  pdb:{s:"Protein Data Bank",t:"RCSB Protein Data Bank release counts by year and method, retrieved 22 November 2026",u:"https://www.rcsb.org/"},
  afdb:{s:"AlphaFold database",t:"AlphaFold Protein Structure Database changelog (EMBL-EBI and Google DeepMind)",u:"https://alphafold.ebi.ac.uk/"},
  nhgri:{s:"NHGRI",t:"National Human Genome Research Institute, DNA Sequencing Costs: Data from the NHGRI Genome Sequencing Program",u:"https://www.genome.gov/about-genomics/fact-sheets/dna-sequencing-costs-data"},
  gidb:{s:"GI-DB",t:"GI-DB, the GenomeIndia variant database, Indian Biological Data Centre",u:"https://ibdc.dbt.gov.in/gidb/"},
  gidbpaper:{s:"GI-DB paper, 2026",t:"GI-DB: a comprehensive variant database for exploring the extensive genetic diversity of the Indian population (2026)",u:"https://pubmed.ncbi.nlm.nih.gov/43053325"},
  bioe3:{s:"BioE3 policy",t:"Department of Biotechnology, BioE3 Policy implementation plan",u:"https://birac.nic.in/webcontent/1739555001_BioE3_implimentation_plan.pdf"},
  bioai:{s:"Parliament reply on Bio-AI hubs",t:"Parliament Question: Implementation of BioE3 Policy (Bio-AI Hubs, letters of intent received and recommended)",u:"https://www.pib.gov.in/PressReleasePage.aspx?PRID=2288306&reg=3&lang=1"},
  biofound:{s:"Parliament reply on biofoundries",t:"Parliament Question: BioE3 Policy for Biomanufacturing (national network of biofoundries)",u:"https://www.pib.gov.in/PressReleasePage.aspx?PRID=2201549&reg=3&lang=1"},
  bioecoind:{s:"Engineering Biology, 2026",t:"Gupta et al., Bioeconomy in India: Policy, Prospects and Perspective, Engineering Biology (2026)",u:"https://ietresearch.onlinelibrary.wiley.com/doi/10.1049/enb2.70008"},
  indiaai:{s:"IndiaAI Mission",t:"IndiaAI Mission common compute capacity, Lok Sabha reply, March 2026",u:"https://indiaai.gov.in/"},
  dstrd:{s:"DST R&D Statistics 2025-26",t:"Department of Science and Technology, Research and Development Statistics at a Glance 2025-26 (July 2026)",u:"https://dst.gov.in/sites/default/files/RD%20STATISTICS%20AT%20A%20GLANCE%202025-26.pdf"},
  nobel20:{s:"Nobel Prize 2020",t:"Nobel Prize in Chemistry 2020 (Charpentier and Doudna, CRISPR-Cas9)",u:"https://www.nobelprize.org/prizes/chemistry/2020/summary/"},
  nobel18:{s:"Nobel Prize 2018",t:"Nobel Prize in Chemistry 2018 (Arnold, Smith and Winter, directed evolution)",u:"https://www.nobelprize.org/prizes/chemistry/2018/summary/"},
  nobel17:{s:"Nobel Prize 2017",t:"Nobel Prize in Chemistry 2017 (Dubochet, Frank and Henderson, cryo-electron microscopy)",u:"https://www.nobelprize.org/prizes/chemistry/2017/summary/"},
  nobel24:{s:"Nobel Prize 2024",t:"Nobel Prize in Chemistry 2024 (Baker, Hassabis and Jumper, protein design and structure prediction)",u:"https://www.nobelprize.org/prizes/chemistry/2024/summary/"},
  icar25:{s:"ICAR, genome-edited rice",t:"ICAR, announcement of the genome-edited rice varieties DRR Dhan 100 (Kamala) and Pusa DST Rice 1, 2025",u:"https://icar.org.in/en/union-agriculture-minister-shri-shivraj-singh-chouhan-announces-two-genome-edited-rice-varieties"},
  alphafold3:{s:"AlphaFold 3, Nature",t:"Abramson et al., Accurate structure prediction of biomolecular interactions with AlphaFold 3, Nature (2024)",u:"https://www.nature.com/articles/s41586-024-07487-w"},
  rfdiff:{s:"RFdiffusion, Nature",t:"Watson et al., De novo design of protein structure and function with RFdiffusion, Nature (2023)",u:"https://www.nature.com/articles/s41586-023-06415-8"},
  ichnos:{s:"Glenmark and AbbVie, 2025",t:"Ichnos Glenmark Innovation and AbbVie licensing agreement for ISB 2001 (2025)",u:"https://news.abbvie.com/2025-07-10-AbbVie-and-Ichnos-Glenmark-Innovation-IGI-Announce-Exclusive-Global-Licensing-Agreement-for-ISB-2001,-a-First-in-Class-CD38xBCMAxCD3-Trispecific-Antibody"},
  prefusion:{s:"Pallesen et al., PNAS",t:"Pallesen et al., Immunogenicity of a prefusion-stabilised coronavirus spike protein (2017), the 2P design later used in Covid-19 vaccines",u:"https://www.pnas.org/doi/10.1073/pnas.1707304114"},
  wrights:{s:"Wright, 1936",t:"Wright, Factors Affecting the Cost of Airplanes, Journal of the Aeronautical Sciences (1936) — the learning curve",u:"https://arc.aiaa.org/doi/10.2514/8.155"},
  insacog:{s:"INSACOG",t:"INSACOG, Indian SARS-CoV-2 Genomics Consortium",u:"https://dbtindia.gov.in/"},
  ukbb:{s:"UK Biobank",t:"UK Biobank whole-genome sequencing of 500,000 participants",u:"https://www.ukbiobank.ac.uk/"},
  rosalind:{s:"OpenAI, GPT-Rosalind",t:"OpenAI, GPT-Rosalind for life-science research (April 2026)",u:"https://openai.com/"},
  fiveyear:{s:"China 15th Five-Year Plan",t:"Outline of the 15th Five-Year Plan (2026-2030), People's Republic of China",u:"https://english.www.gov.cn/2026special/2026npcandcpcc/202603/05/content_WS69a8eea9c6d00ca5f9a09891.html"},
  crs15:{s:"Congressional Research Service",t:"US Congressional Research Service, China's 15th Five-Year Plan: S&T and Economic Priorities",u:"https://www.congress.gov/crs_external_products/IF/PDF/IF13204/IF13204.1.pdf"},
  indus2:{s:"RRCAT Indus-2",t:"Raja Ramanna Centre for Advanced Technology, Indus-2 protein crystallography beamline",u:"https://www.rrcat.gov.in/"},
  esurvey:{s:"Economic Survey 2025-26",t:"Economic Survey 2025-26, Government of India",u:"https://www.indiabudget.gov.in/economicsurvey/"}
};

/* ---------- headline figures ---------- */
const FACTS = {
  bioecon25:{v:195.3,u:"$bn",y:2025,s:"iber26",n:"up 17.9% from $165.7bn in 2024"},
  bioecon24:{v:165.7,u:"$bn",y:2024,s:"iber26"},
  gdpshare25:{v:4.8,u:"% of GDP",y:2025,s:"iber26"},
  target2030:{v:392,u:"$bn",y:2030,s:"niti26",n:"DBT and BIRAC separately use a $300bn-plus target for 2030"},
  target2035:{v:691,u:"$bn",y:2035,s:"niti26",n:"5-6% of a projected $11tn GDP; 30 million jobs"},
  target2047:{v:2600,u:"$bn",y:2047,s:"niti26",n:"8-10% of an envisaged $30tn GDP"},
  growthFund:{v:50000,u:"₹ crore",y:2026,s:"niti26",n:"proposed BioEconomy Growth Fund, 2026-2035"},
  regTimeline:{v:900,u:"days",y:2026,s:"niti26",n:"average Indian regulatory timeline against about 500 days in peer countries"},
  startups:{v:11855,u:"biotech startups",y:2025,s:"iber26"},
  bioenablers:{v:21,u:"shared bio-enabler facilities",y:2025,s:"bioecoind"},
  biofoundries:{v:6,u:"biofoundries in the national network",y:2026,s:"biofound"},
  bioaiLoI:{v:284,u:"letters of intent for Bio-AI hubs",y:2026,s:"bioai",n:"15 hubs recommended for support"},
  bioaiHubs:{v:15,u:"Bio-AI hubs recommended",y:2026,s:"bioai"},
  gpus:{v:38231,u:"GPUs on the IndiaAI compute portal",y:2026,s:"indiaai",n:"₹65 per GPU-hour; the pool passed 45,000 by June 2026"},
  gpuPrice:{v:65,u:"₹ per GPU-hour",y:2026,s:"indiaai"},
  gerd:{v:0.84,u:"% of GDP",y:"2023-24",s:"dstrd",n:"₹2.45 lakh crore; projected 0.90% for 2025-26. The Economic Survey 2025-26 still quotes the older 0.64% figure for 2020-21."},
  genomes:{v:10074,u:"genomes sequenced",y:2025,s:"gidb",n:"83 population groups, held at the Indian Biological Data Centre"},
  variants:{v:136,u:"million variants",y:2026,s:"gidbpaper",n:"44 million of them absent from other databases"},
  ukbb:{v:500000,u:"genomes with linked health records",y:2025,s:"ukbb"},
  cryoFacilities:{v:7,u:"national cryo-EM facilities",y:2026,s:"bioecoind",n:"NCBS-inStem, IISc, RCB, IIT Bombay, IIT Kanpur, IIT Madras and Bose Institute"},
  pdbTotal:{v:258244,u:"experimental structures with protein",y:2026,s:"pdb"},
  afdbTotal:{v:241070489,u:"predicted structures",y:2025,s:"afdb",n:"September 2025 release, about 933 times the experimental total"},
  emShare25:{v:41.6,u:"% of new protein structures",y:2025,s:"pdb",n:"electron microscopy, against 2.4% in 2015"},
  hgpCost:{v:2700,u:"$mn",y:2003,s:"nhgri",n:"the Human Genome Project, 13 years of work"},
  genomeCost:{v:525,u:"$ per genome",y:2022,s:"nhgri",n:"the last year in the NHGRI production-cost series"}
};

/* ---------- India's imports of biology inputs (DGCI&S, US$ million) ---------- */
const TRADE = {
  note:"India's imports, calendar years, 6-digit HS codes. 2026 covers January to September.",
  src:"dgcis",
  enzymes:{code:"3507",label:"Enzymes and prepared enzymes",
    years:[2020,2021,2022,2023,2024,2025,2026],
    total:[122.1,167.7,166.4,137.5,174.1,230.2,182.6],
    china:[39.4,50.9,75.1,68.0,84.2,129.3,94.8],
    chinaPct:[32.3,30.4,45.1,49.5,48.4,56.2,51.9],
    denmark:[20.3,21.2,20.0,8.9,15.0,31.6,27.1],
    usa:[11.8,15.3,12.7,10.7,20.3,13.6,14.5]},
  nucleic:{code:"293499",label:"Nucleic acids and other heterocyclic compounds",
    years:[2020,2021,2022,2023,2024,2025,2026],
    total:[546.3,906.7,960.3,671.7,705.2,655.8,593.3],
    chinaPct:[67.6,58.1,59.4,65.1,67.8,68.3,71.6]},
  instruments2025:[
    {code:"382219",label:"Laboratory and diagnostic reagents",total:708.6,china:7.5,usa:19.8,germany:15.7},
    {code:"293499",label:"Nucleic acids, other heterocyclics",total:655.8,china:68.3,usa:2.9,germany:1.9},
    {code:"902790",label:"Parts and accessories for analytical instruments",total:440.8,china:5.7,usa:17.2,germany:14.8},
    {code:"902789",label:"Other instruments for physical or chemical analysis",total:396.0,china:20.8,usa:19.5,germany:7.7},
    {code:"902750",label:"Optical instruments using optical radiation",total:333.0,china:8.6,usa:15.6,germany:8.0},
    {code:"902720",label:"Chromatographs and electrophoresis instruments",total:323.7,china:4.0,usa:8.1,germany:22.7},
    {code:"902710",label:"Gas or smoke analysis apparatus",total:280.6,china:6.3,usa:14.3,germany:16.3},
    {code:"902730",label:"Spectrometers and spectrophotometers",total:214.6,china:11.3,usa:13.3,germany:19.5},
    {code:"902781",label:"Mass spectrometers",total:116.5,china:0.4,usa:10.7,germany:36.0},
    {code:"901210",label:"Electron and proton microscopes",total:52.0,china:2.7,usa:2.4,germany:21.0},
    {code:"293420",label:"Benzothiazole compounds",total:29.4,china:90.3,usa:0.1,germany:0.0},
    {code:"293410",label:"Thiazole ring compounds",total:32.9,china:45.2,usa:0.8,germany:0.0}
  ],
  msPartners2025:[{p:"Singapore",v:56.8},{p:"Germany",v:42.0},{p:"United States",v:12.5},{p:"Rest of world",v:5.2}],
  emPartners2025:[{p:"Germany",v:10.9},{p:"Singapore",v:10.4},{p:"Czech Republic",v:9.2},{p:"United Kingdom",v:7.7},{p:"Japan",v:6.6},{p:"Rest of world",v:7.2}]
};

/* ---------- structures released in the Protein Data Bank, by method ---------- */
const PDBM = {
  src:"pdb", note:"Entries containing at least one protein chain, by first release year. 2026 runs to 18 November.",
  years:[2000,2001,2002,2003,2004,2005,2006,2007,2008,2009,2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025,2026],
  xray:[2163,2327,2492,3505,4348,4327,5438,6060,6109,6586,7088,7243,8053,8629,8694,8482,9820,9953,9770,9520,11080,9003,9649,9387,9065,9817,8865],
  em:[10,13,24,27,14,23,28,19,42,40,56,52,67,108,191,216,411,563,881,1447,2367,2943,4086,4531,5758,7162,6964],
  nmr:[305,348,367,454,660,830,805,901,621,510,463,479,487,450,501,399,398,368,357,335,329,304,262,232,233,191,180],
  total:[2482,2690,2886,3989,5030,5186,6277,6990,6782,7150,7624,7790,8614,9205,9399,9116,10651,10902,11047,11332,13820,12284,14054,14216,15248,17236,16047]
};

/* ---------- cost of sequencing one human genome (NHGRI production cost) ---------- */
const SEQCOST = {
  src:"nhgri", note:"NHGRI production cost at its funded centres. The series ends in 2022; a 2026 core-facility rate card for a 30x whole genome sits a little below the last published figure.",
  points:[[2001,95263072],[2002,70175437],[2003,61448422],[2004,34629186],[2005,22135182],[2006,14000000],
    [2007,9408739],[2008,1352982],[2009,232735],[2010,47000],[2011,10497],[2012,7666],[2013,5096],[2014,4920],
    [2015,4211],[2016,1245],[2017,1121],[2018,1083],[2019,942],[2020,689],[2021,562],[2022,525]]
};

/* ---------- bioeconomy path ---------- */
const BIOPATH = {
  src:"iber26", srcTarget:"niti26",
  actual:[[2014,10],[2020,70.2],[2021,80.12],[2022,137],[2023,151],[2024,165.7],[2025,195.3]],
  targets:[[2030,392],[2035,691],[2047,2600]],
  note:"Reported size to 2025, then the NITI Aayog projections. The 2020-2023 points come from successive editions of the India BioEconomy Report. The jump between 2021 and 2022 follows a change in how the BioIndustrial segment was counted rather than growth of that size in one year, so the early part of this line should be read as a series of estimates rather than one consistent measurement."
};

/* ---------- timeline of controls and policy ---------- */
const TIMELINE = [
  {d:"Aug 2024",t:"India approves the BioE3 policy",k:"india",s:"bioe3",
   b:"Biotechnology for Economy, Environment and Employment. It funds shared facilities: biofoundries, biomanufacturing hubs and Bio-AI hubs."},
  {d:"16 Jan 2025",t:"US controls high-parameter flow cytometers and some mass spectrometers",k:"control",s:"bis25",
   b:"An interim final rule moves them into a new control number, 3A069. The stated reason is that such instruments produce the large, high-content biological datasets that train AI models for biology."},
  {d:"2025",t:"ICAR releases two genome-edited rice varieties",k:"india",s:"icar25",
   b:"DRR Dhan 100 (Kamala), with more grains per panicle, and Pusa DST Rice 1, which tolerates drought and salt. Both were made with site-directed nuclease edits that leave no foreign DNA behind, which is why India's rules treat them differently from a genetically modified crop."},
  {d:"2025",t:"GenomeIndia data opens through the Indian Biological Data Centre",k:"india",s:"gidb",
   b:"10,074 genomes from 83 population groups. The variant database published in 2026 catalogues 136 million variants, 44 million of them not found elsewhere."},
  {d:"Sep 2025",t:"India announces a national network of 21 bio-enabler facilities",k:"india",s:"bioecoind",
   b:"Shared infrastructure for scale-up, testing and commercialisation under BioE3."},
  {d:"18 Dec 2025",t:"The BIOSECURE Act becomes US law",k:"control",s:"biosecure",
   b:"Section 851 of the FY2026 defence authorisation. Federal procurement and grants are closed to biotechnology companies of concern. The enacted text names no company; designation runs through an administrative list."},
  {d:"Apr 2026",t:"A life-science AI model reaches general release under restricted access",k:"ai",s:"rosalind",
   b:"GPT-Rosalind was offered to qualified organisations under a trusted-access programme, and opened to eligible organisations worldwide in September 2026. Eligibility becomes part of research infrastructure."},
  {d:"Mar 2026",t:"China names biomanufacturing a future industry in its 15th Five-Year Plan",k:"china",s:"fiveyear",
   b:"Biomanufacturing sits alongside quantum technology, hydrogen and fusion in the 2026-2030 plan. More than 20 provincial governments have added their own support measures."},
  {d:"Jul 2026",t:"NITI Aayog publishes a bioeconomy roadmap to 2035",k:"india",s:"niti26",
   b:"$691bn by 2035 and $2.6tn by 2047, six national bio-missions, and a proposed ₹50,000 crore growth fund. It names imported inputs, thin scale-up infrastructure and 900-day regulatory timelines as constraints."},
  {d:"16 Oct 2026",t:"China proposes export controls on 40 technologies, biomedicine included",k:"china",s:"mofcom48",
   b:"Announcement No. 48 puts 14 technologies in the prohibited column, among them proprietary cell and gene therapy process platforms, and 26 in the restricted column. Pre-export registration applied from the day of publication."}
];

/* ---------- glossary ---------- */
const GLOSSARY = [
  ["Amino acid","One of 20 building blocks strung together to make a protein."],
  ["Antibody","A Y-shaped protein of the immune system that binds a specific target."],
  ["Antigen","The part of a pathogen that the immune system recognises."],
  ["Biofoundry","A laboratory that automates designing, building and testing engineered organisms."],
  ["Biosimilar","A close copy of a protein drug whose patent has expired."],
  ["CRISPR-Cas9","A genome-editing tool. A guide RNA finds the target and the Cas9 protein cuts the DNA there."],
  ["Cryo-EM","Electron microscopy of rapidly frozen molecules, used to find 3D structures without growing a crystal."],
  ["DBTL cycle","Design, build, test, learn. One pass through the loop that engineering biology runs on."],
  ["Directed evolution","Making many variants of a gene, testing the proteins, keeping the best and repeating."],
  ["Enzyme","A protein that speeds up a chemical reaction."],
  ["Genome","The complete set of DNA in an organism."],
  ["Golden Gate assembly","A way of joining many DNA pieces in one tube in a fixed order, using an enzyme that cuts outside its own recognition site."],
  ["Gibson assembly","Joining DNA pieces by overlapping their ends, with no cutting sites needed."],
  ["LC-MS","Liquid chromatography coupled with mass spectrometry, used to identify proteins and metabolites."],
  ["Mass spectrometer","An instrument that sorts molecular fragments by mass, so software can match them to known proteins or metabolites."],
  ["NMR","Nuclear magnetic resonance spectroscopy. It shows which atoms sit close to which, and how a molecule moves."],
  ["Oligonucleotide (oligo)","A short, chemically made strand of DNA or RNA, usually under 200 letters."],
  ["Omics","Measuring all, or a large share, of one kind of molecule in a sample at once."],
  ["PCR","Polymerase chain reaction. It makes millions of copies of a chosen stretch of DNA."],
  ["Prime editor","A tool that writes short new sequences into a chosen place in the genome."],
  ["Proteomics","Measuring the proteins present in a sample, usually by mass spectrometry."],
  ["SDN-1, -2, -3","Classes of genome edit, from small changes with no foreign DNA (1) to insertion of whole genes (3)."],
  ["Utilisation (ρ)","The share of an instrument's available time that is already booked. Waiting time climbs steeply as it approaches 1."],
  ["X-ray crystallography","Firing X-rays at a crystal of a protein and calculating the arrangement of atoms from how they scatter."]
];
