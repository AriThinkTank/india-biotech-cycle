# Reading, Writing and Computing Biology — an interactive companion

A static, single-page dashboard that explains synthetic biology, sequencing and omics, structural
biology and computational biology to a reader with no background in biology, and then lets that reader
run a model of the design–build–test–learn cycle that joins them, with the economics and the trade
position attached.

It is the interactive companion to the explainer *Reading, Writing and Computing Biology*
(November 2026).

## What is in it

| Tab | What it holds |
|---|---|
| Start here | The five facts about living things that everything else refers back to, and a summary of where India stands. |
| Writing biology | DNA to protein as a four-step walkthrough, DNA assembly methods, genome editing and the SDN classes, and a directed-evolution model with sliders. |
| Reading biology | Sequencing and its cost curve, the four omics layers, and the three ways of finding a protein's shape, with Protein Data Bank release counts by method from 1976 to 2026. |
| Computing biology | Structure prediction and protein design, prediction against measurement on a log scale, and why access to frontier life-science models is an infrastructure question. |
| The loop | The cycle drawn to scale, and an agent simulation in which each dot is a project moving between stations with visible queues. |
| Model lab | The model itself: about twenty controls, a live equation, instrument queue gauges, a cost breakdown, a sensitivity ranking and a one-at-a-time response curve. |
| How it was built | The model derived one line at a time, with the source or the reasoning for every constant, including why the exponent on data is 0.10 and not 1. |
| Economics | The published targets worked backwards into a required flow of validated designs, growth rates, a learning curve and the cost of one cycle. |
| Geopolitics | India's imports of enzymes, nucleic acids and instruments by origin, a timeline of control measures, and a supply shock run through the model. |
| Pathways | Whatever the controls are set to, turned into a named pathway, a funnel and a ranked set of recommendations that each state what triggered them. |
| Sources | Every figure with a link, notes on the limits of each dataset, and a glossary. |

## The model in one line

A cycle takes `T = T_design + T_build + T_test(T) + T_learn` days. Test time depends on `T`, because a
shorter cycle sends projects back to the instruments more often, so the model solves for the single
value of `T` where both sides agree. Waiting at each instrument uses the standard M/M/1 result
`W = t·ρ/(1−ρ)`. The share of attempts that work is `p = p₀ · g · D^0.10 · r^0.5`.

Every constant is either read off a published source or declared as a judgement, and the "How it was
built" tab lists which is which. None of the coefficients were fitted to data, because the data needed
to fit them is not published. The model is arithmetic with its assumptions written down, not an
estimate.

## Running it

It is a static page with no build step, no dependencies and no network calls. Open `index.html` in a
browser, or serve the folder:

```sh
python3 -m http.server 8000
```

## Deploying to GitHub Pages

Either route works.

**From a branch.** Push the contents of this folder to the repository root on `main`, then in the
repository settings under Pages choose "Deploy from a branch", branch `main`, folder `/ (root)`. The
`.nojekyll` file is already present, which stops Jekyll from interfering.

**From Actions.** The workflow in `.github/workflows/pages.yml` publishes the whole folder on every push
to `main`. In the repository settings under Pages, set the source to "GitHub Actions".

## Layout

```
index.html              all the page content
assets/css/style.css    the palette and layout
assets/js/data.js       every figure used anywhere, with its source and link
assets/js/model.js      the cycle model, the parameters and the recommendation rules
assets/js/charts.js     hand-written SVG chart helpers, so there is no charting library
assets/js/sim.js        the agent simulation
assets/js/app.js        wiring: tabs, rendering, controls
```

To change a figure, edit `assets/js/data.js`. To change the model, edit `assets/js/model.js`; the
derivation tab reads its text and its constants from the same file, so the explanation stays in step
with the arithmetic.

## Sources

Trade figures are from India's Directorate General of Commercial Intelligence and Statistics. Structure
counts are from the RCSB Protein Data Bank's release records, retrieved on 22 November 2026. Sequencing
costs are the National Human Genome Research Institute's production-cost series. Policy figures are from
the department or ministry that published them, and the bioeconomy projections are from NITI Aayog's
July 2026 roadmap. Every one is listed with a link on the Sources tab.

## Licence

Code is MIT. Text is CC BY 4.0. The underlying data belongs to the bodies that published it, under their
own terms.
