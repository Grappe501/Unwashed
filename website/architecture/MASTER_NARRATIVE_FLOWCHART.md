# UE-072 — Master narrative flowchart

Status: editorial architecture, not acceptance of current rendered pages. This diagram expresses optional reading relationships. It is not a mandatory sequence, and every narrative page must contain substantive reading before utility navigation.

## Reading levels

| Elevation | Target | Purpose |
|---|---|---|
| 30,000 ft | Grade 8 | Issue, stakes and daily life |
| 15,000 ft | Grades 9–10 | Proposed solution and practical effects |
| 5,000 ft | Grades 11–12 | Mechanisms, evidence and trade-offs |
| 500 ft | Undergraduate and graduate | Provision-level evidence, methodology and uncertainty |
| 5 ft | Doctoral and legislative professional | Exact text, source records, legal and technical evidence |

## Master diagram

```mermaid
flowchart TD
  home["30,000 ft — Arkansas eggs: the big picture"]
  overview["30,000 ft — Context"]
  home --> overview
  bill["15,000 ft — The proposed law"]
  home --> bill
  research["15,000 ft — Evidence and research"]
  home --> research
  safety["15,000 ft — Food safety"]
  home --> safety
  economics["15,000 ft — Farm economics"]
  home --> economics
  arkansas["15,000 ft — Arkansas agriculture"]
  home --> arkansas
  legislators["15,000 ft — Legislative research"]
  home --> legislators
  citizens["15,000 ft — Citizen education"]
  home --> citizens
  access["5,000 ft — Eligibility and sales channels"]
  bill --> access
  standards["5,000 ft — Proposed safeguards"]
  bill --> standards
  implementation["5,000 ft — Implementation and oversight"]
  bill --> implementation
  options["5,000 ft — Alternative policy approaches"]
  bill --> options
  status["5,000 ft — Legislative status"]
  bill --> status
  studies["5,000 ft — Scientific studies"]
  research --> studies
  claims["5,000 ft — Evidence claims"]
  research --> claims
  states["5,000 ft — State comparisons"]
  research --> states
  legal_sources["5,000 ft — Legal source library"]
  research --> legal_sources
  discovery["5,000 ft — Research relationships"]
  research --> discovery
  bloom["5,000 ft — Natural cuticle"]
  safety --> bloom
  storage["5,000 ft — Refrigeration and storage"]
  safety --> storage
  handling["5,000 ft — Safe handling"]
  safety --> handling
  science["5,000 ft — Scientific synthesis"]
  safety --> science
  appraisal["5,000 ft — Safeguard appraisal"]
  safety --> appraisal
  washing["5,000 ft — Hand-washing labor"]
  economics --> washing
  costs["5,000 ft — Production costs"]
  economics --> costs
  demand["5,000 ft — Consumer demand"]
  economics --> demand
  econ_intel["5,000 ft — Economic research"]
  economics --> econ_intel
  flocks["5,000 ft — Small-flock inventory"]
  arkansas --> flocks
  markets["5,000 ft — Local markets"]
  arkansas --> markets
  production["5,000 ft — Egg production"]
  arkansas --> production
  atlas["5,000 ft — Agricultural atlas"]
  arkansas --> atlas
  counties["5,000 ft — County agricultural data"]
  arkansas --> counties
  legal["5,000 ft — Legal crosswalk"]
  legislators --> legal
  history["5,000 ft — Legislative history"]
  legislators --> history
  papers["5,000 ft — Research papers"]
  legislators --> papers
  packet["5,000 ft — Research collection"]
  legislators --> packet
  review["5,000 ft — Independent review"]
  legislators --> review
  learn["5,000 ft — Public learning"]
  citizens --> learn
  facts["5,000 ft — Qualified facts"]
  citizens --> facts
  participation["5,000 ft — Civic information"]
  citizens --> participation
  media["5,000 ft — Media evidence"]
  citizens --> media
  access --> prov["500 ft — 11 legislative provisions across three themes"]
  standards --> prov
  implementation --> prov
  prov --> comparisons["500 ft — current versus proposed comparisons"]
  prov --> exact["5 ft — exact provisions and complete draft"]
  comparisons --> exact
  science --> scientific["500 ft — 5 scientific themes"]
  scientific --> studiesleaf["5 ft — 24 evidence records and 13 claim records"]
  studies --> studiesleaf
  claims --> studiesleaf
  states --> statesleaf["500 ft pathways → 5 ft state source records"]
  counties --> countyleaf["500 ft 75 county profiles → 5 ft source bands"]
  legal --> legalleaf["500 ft crosswalk → 5 ft statutory and federal sources"]
  papers --> papersleaf["500 ft complete papers → 5 ft sections and references"]
  options --> billpreview["5 ft draft and option document visuals"]
  exact --> billpreview
```

## Detailed narrative node register

The [machine-readable graph](./narrative-map.json) contains 440 individually named nodes and 562 planned contextual relationships. Source records are expanded from the repository's bill, science, state, legal, paper and county inventories. Links in this plan are intended relationships, not a claim that they already exist in the rendered site.

### The proposed law

- Eligibility and sales channels: `/bill/topics/access/` — Who could sell, to whom, and where?
- Proposed safeguards: `/bill/topics/standards/` — What would the handling and disclosure conditions require?
- Implementation and oversight: `/bill/topics/implementation/` — What would have to happen before implementation?
- Alternative policy approaches: `/bill/options/` — How do the three distinct approaches differ?
- Legislative status: `/bill/status/` — Is the proposal filed or enacted?

### Evidence and research

- Scientific studies: `/research/studies/` — What evidence supports or qualifies each conclusion?
- Evidence claims: `/research/claims/` — Which assertions are supported or unresolved?
- State comparisons: `/research/states/` — What comparable sales pathways exist?
- Legal source library: `/research/legal/` — Which legal documents underpin the research?
- Research relationships: `/research/discovery/` — How do evidence and unresolved questions connect?

### Food safety

- Natural cuticle: `/safety/bloom/` — What does the shell barrier do and not do?
- Refrigeration and storage: `/safety/storage/` — What differs between home and sales requirements?
- Safe handling: `/safety/handling/` — What safeguards matter from collection through purchase?
- Scientific synthesis: `/safety/science/` — How do microbiological, quality and storage outcomes differ?
- Safeguard appraisal: `/safety/appraisal/` — Which controls address which risks and what remains uncertain?

### Farm economics

- Hand-washing labor: `/economics/hand-washing/` — How does washing time accumulate under explicit assumptions?
- Production costs: `/economics/costs/` — Which costs could change and which remain?
- Consumer demand: `/economics/demand/` — What must be measured before forecasting demand?
- Economic research: `/economics/intelligence/` — How do measured data and hypothetical scenarios differ?

### Arkansas agriculture

- Small-flock inventory: `/arkansas/flocks/` — What do the published size bands measure?
- Local markets: `/arkansas/markets/` — What do all-product direct sales data establish?
- Egg production: `/arkansas/production/` — How do statewide annual totals differ from small-farm production?
- Agricultural atlas: `/arkansas/atlas/` — How do geographical and historical comparisons work?
- County agricultural data: `/arkansas/counties/` — How should local inventories and withheld data be interpreted?

### Legislative research

- Legal crosswalk: `/legislators/legal/` — Which statutory and regulatory provisions interact with the draft?
- Legislative history: `/bill/history/` — How did the existing framework evolve?
- Research papers: `/legislators/papers/` — What does the full research in each discipline establish?
- Research collection: `/legislators/packet/` — How do the five working papers fit together?
- Independent review: `/legislators/review/` — What must qualified reviewers independently examine?

### Citizen education

- Public learning: `/citizens/learn/` — What facts and distinctions should a citizen understand?
- Qualified facts: `/citizens/facts/` — Which statements can be accurately explained?
- Civic information: `/citizens/participation/` — Where can readers examine official records?
- Media evidence: `/citizens/media/` — How can graphics and reporting be understood with their sources?

## Article acceptance rules

- 30,000 ft: Grade 8 target, common vocabulary, brief sentences, explain the issue and its limits without requiring any click. Introduce technical language only with a definition and an optional contextual link.
- 15,000 ft: practical transaction and consequences; explain the proposed solution, safeguards and people affected.
- 5,000 ft: substantial subject narrative, mechanisms, evidence, limitations, meaningful examples and relevant competing considerations.
- 500 ft: analyze one question, provision or technical topic in depth, including methods, assumptions, source scope, unresolved issues and practical implications.
- 5 ft: preserve exact draft text and primary evidence, distinguish source from interpretation and provide precise source locators, methodological limitations and independent review status. Doctoral precision, not unnecessary jargon.
- Each layer should answer its own central question. Inline links are optional; allow direct jumps, cross-domain links and returns. Do not create another empty gate.
- Readability scores are editorial aids only. Use a sample of the rendered prose, not navigation, legal quotes or citations, and require human reading review.
- Document previews, calculators, county indexes, map filters, sharing, search and downloads are supporting resources, not compulsory elevations. Preserve accessibility and source text.

## Conversion order

1. Freeze the graph and reconcile all generated routes against it. Classify remaining pages as explanatory narrative, technical source record, optional index/tool, or duplicate/pagination.
2. Review Grade 8 homepage/overview for accuracy and comprehension before expanding the 15,000-ft hub narratives.
3. Complete all 5,000-ft subject narratives, then 500-ft provision/topic narratives. Retain exact legal and source material at 5 ft.
4. Verify contextual links, reading depth, mobile readability, source fidelity, all legal-status disclosures, and existing publication hashes. Do not merge until release acceptance.

The current graph explicitly names the principal narrative and record nodes; additional generated research, review, atlas and utility routes must be reconciled against the final route manifest before declaring full coverage. No existing research, legislation, or accepted PDF publication is rewritten by this architecture document.

## UE-077 — Narrative acceptance and next elevation

The six UE-076 subject modules contain all 33 planned 5,000-ft articles. The 42-article rendered reconciliation inventory checks exact contextual link phrases, destination routes and graph edges. The complete route comparison records graph mismatches and unmapped generated routes separately from the writing inventory. The [500-foot implementation plan](./500FT_IMPLEMENTATION_PLAN.md) and [machine-readable work queue](./500FT_WORK_QUEUE.json) allocate all 162 mapped detailed-analysis subjects once across 15 passes. Human readability, visual and independent specialist acceptance remain separate gates. No 500-ft expansion or production merge is authorized by this audit alone.
