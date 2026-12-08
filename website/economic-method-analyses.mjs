// UE-078.07: source-derived and illustrative economic analysis; no observed policy impact.
export const economicMethodAnalyses={
  "/economics/intelligence/evidence/threshold/": [
    [
      "Define the population before counting",
      "USDA Census of Agriculture Table 30 reports farms with layers and layer inventory in Arkansas, not businesses that sell shell eggs. The 2022 archived table records 4,525 farms and 14,421,929 layers. The proposed statute uses a threshold of fewer than 700 hens, but also defines the eligible transaction and origin of eggs. The [exact eligibility language](/bill/eligibility/text/) must therefore be read independently of the statistical categories. A census farm below the numerical threshold may produce solely for household use, while an operation above it cannot be made eligible by relabeling its products. Inventory is a starting population for analysis, not a legal determination."
    ],
    [
      "Reproduce the unambiguous count",
      "The first three published bands contain 3,734, 265 and 93 farms. Addition gives 4,092 farms with one to 399 layers. Their layer counts are 61,403, 16,820 and 15,522, totaling 93,745. The next band spans 400 through 3,199 layers and contains eight farms and 6,800 layers. The mixed band crosses the legislative threshold, so counting every farm in that band would overstate the maximum supported by its aggregate total. The calculation uses integer counts, not an assumed uniform distribution. The [economic working paper source register](/legislators/papers/economics/sources/) retains the original source trail; the individual Table 30 PDF was not freshly accessible during this pass."
    ],
    [
      "Derive the feasible range",
      "Let k denote the number of farms in the mixed band with fewer than 700 layers. Their total must fall between 400k + 700(8 − k) and 699k + 3,199(8 − k). Test each integer k from zero through eight against the observed 6,800 layers. The feasible values are 0, 1, 2, 3, 4, 5, 6, 7. At k = 8 the maximum is 5,592, so that endpoint is impossible. At k = 0 the range starts at 5,600 and includes 6,800. At k = 7 the maximum is 8,092 and the minimum is 3,500, also encompassing the total. Thus the statewide count lies between 4,092 and 4,099, conditional on the published inventory bands."
    ],
    [
      "Interpret bounds rather than estimate probability",
      "The width of seven farms is not a confidence interval. It is a logical identification region given the published integer constraints. No probability can be assigned to particular feasible counts without a further statistical model or individual data. For example, the midpoint is not automatically a better estimate than either endpoint. The range also does not account for changes in inventory since 2022, flock ownership arrangements, or operations outside the census farm definition. The [county source and methodology](/arkansas/counties/method/) explains why county inventory values are treated as published counts rather than reconstructed producer identities. The aggregate method deliberately avoids attempting to identify any of the eight farms."
    ],
    [
      "Implications for legislative modeling",
      "The range represents only the size criterion in the 2022 census population. It cannot serve as the number of expected applicants, beneficiaries or sellers. To estimate a policy effect, researchers would need to observe which producers meet the remaining conditions, how many sell through the contemplated route, and what changes relative to their current lawful practices. The [producer observation worksheet](/economics/intelligence/measurement/producer/) identifies measurable batch-level inputs. A hypothetical adoption fraction applied to the count would still be an assumption and should be labeled as such. No inference about demand, additional production or statewide revenue follows from the threshold calculation alone."
    ],
    [
      "Reproducibility and review",
      "The existing advanced economics module enumerates feasible integer counts and rejects inconsistent input totals. A reviewer can reproduce the calculation from the three small bands and the mixed-band count, bounds and total without private records. Recheck the original USDA edition and distinguish census reference-year inventory from annual average layers. Confirm the legal interpretation of the threshold independently. Preserve published numbers and document any later revisions as new vintages rather than replacing the historical calculation. The current result is an inventory bound, not a legal eligibility census, an adoption forecast or an estimate of fiscal benefit. Independent review of the economic and legal interpretation remains outstanding."
    ],
    [
      "Threshold sensitivity without an adoption forecast",
      "Holding the archived eight-farm mixed band and 6,800 layers constant, integer enumeration gives 0–6 farms below 500, 0–7 below 700, 2–8 below 1,000 and 5–8 below 1,500. Adding the 4,092 smaller-band farms yields historical identification ranges, not estimates of participation. These alternative cutoffs are mathematical stress tests, not proposed amendments. The existing [county source and methodology](/arkansas/counties/method/) remains essential for distinguishing aggregate counts from individual ownership."
    ]
  ],
  "/economics/intelligence/evidence/markets/": [
    [
      "The market measure is broader than eggs",
      "USDA Census of Agriculture Table 2 reports direct food marketing for all qualifying food products, not a shell-egg sales series. The 2017 and 2022 observations provide historical context for direct and regional marketing channels in Arkansas. They do not identify which farms sell eggs, distinguish washing status, or isolate transactions that would fall within the contemplated legislation. The [economic working paper source register](/legislators/papers/economics/sources/) preserves source provenance and the original table locator. The individual PDF endpoint returned an access error in this pass, although the alternate USDA publication result corroborates the archived figures. The analysis should retain that distinction between corroboration and a new visual table extraction."
    ],
    [
      "Direct consumer channel",
      "The reported farm count changed from 1,509 in 2017 to 1,436 in 2022. The arithmetic change is (1,436 − 1,509) / 1,509 × 100 = -4.84 percent. Nominal sales changed from $9,215,000 to $8,537,000, or -7.36 percent. Dividing each total by its corresponding farm count yields approximately $6107 and $5945 per reporting farm. These are ratios of aggregates, not typical individual farm receipts. Changes in the mix of participating farms can influence the ratio even when no individual farm changes its sales."
    ],
    [
      "Regional retail and institutional channel",
      "The corresponding reported farm count for local retail, institutions and food hubs changed from 250 to 513, a 105.20 percent increase. Nominal reported sales changed from $22,835,000 to $43,712,000, a 91.43 percent increase. The increase in this channel is not evidence that the proposed household route would generate similar growth. The [transaction limits text](/bill/limits/text/) identifies the contemplated exclusions, which must be considered independently of the broader census category. A farm may report sales in both marketing channels, so adding the two farm counts does not establish the number of distinct operations."
    ],
    [
      "Nominal values and composition",
      "The comparison uses dollars reported for each census year and does not adjust for inflation. A nominal increase can reflect price changes, quantity changes, product mix or changes in the composition of reporting operations. Even an inflation-adjusted aggregate would not by itself identify the quantity of eggs sold. A change in the number of reporting farms is not a measure of consumer preference. These distinctions are particularly important when using market context to motivate a legislative proposal. The data cannot establish that consumers want unwashed eggs, would pay a premium, or would increase purchases following a change in law."
    ],
    [
      "A measurement pathway",
      "The [consumer research instrument](/economics/intelligence/measurement/consumer/) proposes neutral choices concerning legally available products, with no responses collected. Future reviewed research could distinguish stated preferences from actual transactions, compare prices under equivalent product descriptions and record refusals or uncertainty. A convenience sample at a farmers market may describe the sampled audience but cannot be generalized to the statewide population without a defensible sampling framework. Producer observations would also need to distinguish sold quantities, household use, rejects and unsold inventory. These data would help identify whether an apparent opportunity is a preference, a distribution constraint or a cost difference."
    ],
    [
      "Policy interpretation",
      "The historical figures establish that direct food marketing exists in Arkansas and that reported channel totals changed between census snapshots. They do not establish the incremental economic effect of the discussion draft. A credible analysis would define a baseline, a legally permitted alternative and the affected transaction population before estimating any change. Publish the source year, units, channel definition and calculation alongside every ratio. Preserve the original dataset and avoid joining its aggregate farm counts to the layer inventory as though the records identified the same farms. Independent economic review and an empirical estimate of egg-specific demand remain outstanding."
    ],
    [
      "Decompose the aggregate change",
      "Direct consumer sales per reporting farm fell from approximately $6,107 to $5,945, a nominal decrease of about 2.65 percent. The ratio reflects both changing aggregate receipts and the reporting population. It cannot identify price, quantity or product-mix effects separately. The [consumer research instrument](/economics/intelligence/measurement/consumer/) should therefore measure choices under comparable product descriptions rather than treat these aggregate ratios as willingness to pay."
    ]
  ],
  "/economics/intelligence/evidence/budget/": [
    [
      "Enterprise budgets are conditional models",
      "Missouri Extension publication G741, dated September 2025, provides planning budgets for 60-hen and 600-hen mobile laying operations. The original HTML tables were reopened in this pass. The two scenarios represent different facilities, capital intensity and labor arrangements. They are not matched observations from Arkansas producers, and their differences cannot be attributed to flock size alone. The [economic working paper source register](/legislators/papers/economics/sources/) provides the publication trail. A planning budget is useful for identifying categories of cost and questions to measure locally, provided its assumptions remain distinct from observed market outcomes. Neither scenario establishes actual farm profit or the financial effect of changing a washing requirement."
    ],
    [
      "Reported cost and return",
      "The source reports total costs of $11.50 and $5.69 per dozen for the respective models, against an assumed selling price of $4.70 per dozen. The arithmetic gaps between price and total unit cost are negative $6.80 and negative $0.99. Those gaps are not complete enterprise return calculations because the budget includes additional revenue categories and reported rounded unit costs. Retain the published income-over-total-cost results, negative $6,160.07 and negative $7,167.47, rather than deriving replacements from rounded figures. Reported annual dozens are 937 and 9,372. These are modeled outputs, not observations of realized sales volume."
    ],
    [
      "Labor intensity and attribution",
      "Table 2 reports six and 14.5 hours per week of total labor, including 1.5 and four hours for combined egg cleaning and grading. The combined task shares are 1.5 / 6 = 25 percent and 4 / 14.5 = 27.59 percent. These are not washing-only shares. Collection, grading, handling, packaging and other work may continue under the contemplated route. At the assumed labor valuation of $19.50 per hour, an illustrative weekly value for the combined task is $29.25 and $78, but neither amount can be treated as avoidable savings. The [producer observation worksheet](/economics/intelligence/measurement/producer/) distinguishes actual active and cleanup time from hypothetical differences."
    ],
    [
      "Capital costs and retained obligations",
      "The small model reports a $400 washer investment and $62 annual washer cost; the larger model reports a $9,000 combined washer and candler investment and $810 annual cost. A combined machine may perform a continuing function even if some wet washing is not required under a future route. Existing sunk investment is also distinct from an avoidable future expense. The [exact refrigeration text](/bill/refrigeration/text/) preserves a separate obligation, so the budget's cooler costs cannot automatically be removed. An incremental analysis should identify avoidable cash costs, continuing costs, transition costs and the opportunity value of labor separately."
    ],
    [
      "Source inconsistencies and uncertainty",
      "The archived appraisal identifies a small-case labor-hours inconsistency between tables and a difference between the stated annual eggs per hen and the arithmetic of the narrative laying assumptions. For example, 37 × 5.25 equals 194.25, not the stated 187. This is not a license to silently adjust published outputs. A reviewer should obtain clarification or inspect the underlying workbook before substituting a corrected model. The analysis retains the published results and flags the unresolved discrepancies. It also recognizes that local feed, capital, mortality, labor and sales conditions may differ from the planning assumptions."
    ],
    [
      "Using the budget responsibly",
      "Future research should collect ordinary lawful batch observations and estimate the marginal difference between clearly defined alternatives, not subtract entire cost categories from total expenses. The [batch cost worksheet](/economics/intelligence/batch/) provides an illustrative calculation engine for water, energy, supplies, equipment allocation and time. Its inputs should be replaced with measured values only when those measurements exist. Consider cases where additional screening or packaging costs outweigh avoided expenditure. The publication is a useful regional planning reference, not a forecast of Arkansas profits, measured washing savings or consumer willingness to pay. Independent economic review and local empirical evidence remain outstanding."
    ],
    [
      "Stress-test the marginal decision",
      "At the original model defaults, approximately 779.17 dozen shift annually. The reference case generates $38.96 cash and $194.79 labor opportunity value. The added-cost scenario instead produces negative $127.92 cash and negative $194.79 labor value. The time-saving case produces $52.92 cash and $389.58 labor value. These are conditional outputs, not observed savings. The [producer observation worksheet](/economics/intelligence/measurement/producer/) should measure additional screening and retained work before attributing a positive effect to washing changes."
    ]
  ],
  "/economics/intelligence/evidence/production-value/": [
    [
      "The annual production series",
      "The USDA Poultry Production and Value 2025 Summary, released April 30, 2026, reports annual estimates for the period from December 1 of the previous year through November 30. Printed page 12 was visually inspected during this pass and the Arkansas and United States figures agree with the archived dataset. The series includes hatching and market eggs, which makes it broader than the shell-egg transactions contemplated by the proposal. The [economic working paper source register](/legislators/papers/economics/sources/) retains the original table and release provenance. The value is an industry production measure, not a measure of retail revenue or small-farm profitability."
    ],
    [
      "Arkansas volume and value",
      "Arkansas production increased from 3,979.0 million eggs in 2024 to 4,004.8 million in 2025. The physical change is 25.8 million eggs, or 0.65 percent. Nominal value increased from $840.713 million to $1,058.107 million, a difference of $217.394 million and a 25.86 percent change. Both observations are taken from the same publication vintage to avoid unintentionally combining revised figures from different releases. The different percentage changes show why physical production and nominal value must be analyzed separately. Neither change can be attributed to the proposed legislation."
    ],
    [
      "Derived unit values",
      "Use the published dozen quantities, not rounded egg counts divided by twelve. Arkansas's reported dozen quantities are 331,583,400 and 333,733,600. The ratios of aggregate value to published dozens are $2.535 and $3.171 respectively. The units are dollars per dozen of aggregate production. These ratios combine product categories and do not identify a price received by a particular farmer or paid by a household. A change in the ratio may reflect shifts in the composition of output as well as changes in prices. It should not be used as an observed small-flock selling price."
    ],
    [
      "National comparison",
      "For the United States, reported egg production changed from 109,129.4 million to 105,246.5 million eggs, or -3.56 percent. Nominal production value increased from $21.16065 billion to $31.500605 billion, or 48.86 percent. Arkansas accounted for 3.81 percent of reported national egg production in 2025. The denominator is national all-egg production, not national small-farm output. The differing state and national changes are descriptive comparisons; they do not establish the causes of changing volume or value."
    ],
    [
      "Avoid a misleading statewide multiplier",
      "Multiplying total Arkansas production value by a presumed percentage of producers adopting the proposed route would combine incompatible populations. The [exact eligibility provision](/bill/eligibility/text/) describes a limited category, while the annual estimate includes large operations and hatching eggs. Similarly, the [county source and methodology](/arkansas/counties/method/) describes census inventory rather than annual production. The necessary bridge from inventory to lawful direct sales would require measured output, sale shares and participation in the relevant category. These quantities are not provided by the annual industry aggregate. No statewide revenue increase or market capture estimate should be presented as an observed result."
    ],
    [
      "Reproducible use and review",
      "A reviewer can reproduce every ratio using the source table's published units and convert thousands of dozens and thousands of dollars consistently. Record the release date and retain the data vintage because official estimates may be revised. Report nominal value and physical volume separately and avoid presenting the aggregate ratio as a retail quote. The [producer observation worksheet](/economics/intelligence/measurement/producer/) and [consumer research instrument](/economics/intelligence/measurement/consumer/) identify distinct future measurements for producer practices and consumer preferences. The annual series establishes the scale of Arkansas's egg industry, not the incremental consequences of the discussion draft. Independent economic appraisal and policy-specific observations remain outstanding."
    ],
    [
      "Separate volume and unit-value effects",
      "Using the archived April 2026 edition, Arkansas production rose approximately 0.65 percent from 2024 to 2025, while nominal value rose 25.86 percent. Dividing reported value by published dozens yields approximately $2.54 and $3.17 respectively. This arithmetic decomposition does not identify a causal price effect, because the aggregate includes hatching and market eggs and may reflect changing composition. The [economic working paper source register](/legislators/papers/economics/sources/) preserves the vintage."
    ]
  ],
  "/economics/intelligence/measurement/": [
    [
      "Define the estimand before collecting data",
      "The purpose of empirical measurement is to estimate a specified difference under clearly defined conditions, not to collect favorable anecdotes. A useful producer-level estimand could be the marginal cash cost per dozen associated with a particular lawful handling practice. A separate estimand could concern the opportunity value of time. The [producer observation worksheet](/economics/intelligence/measurement/producer/) provides an offline template that distinguishes time, utilities, supplies, equipment and quantities. The proposal has not been enacted and the research must not encourage producers to depart from existing law. No website submissions, survey responses or verified observations have been collected under this protocol."
    ],
    [
      "Sampling and observation units",
      "A batch is an observation unit but batches from one farm are not independent farms. A study should identify the target population, recruitment method, flock-size strata, timing and whether observations are repeated within operations. Seasonal variation, market channel, equipment and scale may affect results. If one farm uses a particular process and another uses a different one, those differences can be confounded with the process itself. The [county source and methodology](/arkansas/counties/method/) provides inventory context but cannot supply a sampling frame of eligible sellers. A convenience sample can inform exploratory questions without establishing a representative statewide mean."
    ],
    [
      "Reproducible cost identity",
      "The existing batch worksheet computes cash per dozen as (water gallons × water rate + energy use × energy rate + supplies + annual avoidable equipment cost / annual batches) / dozens handled. Time per dozen is active and cleanup minutes divided by dozens. For illustration only, ten dozen with $0.05 water, $0.15 energy, $0.80 supplies and $0.50 equipment allocation produces $1.50 / 10 = $0.15 per dozen; twenty minutes gives two minutes per dozen. These are hypothetical inputs, not measured costs. The [batch worksheet](/economics/intelligence/batch/) permits inspection of these assumptions and does not submit data."
    ],
    [
      "Separate output, sales and waste",
      "The denominator must be explicit because dozens handled, packed, offered and sold may differ. A cost per dozen handled cannot automatically be interpreted as cost per dozen sold when rejects or unsold eggs occur. Record the relevant quantities separately and identify the cost allocation convention before comparing observations. Labor valued at an assumed hourly rate is not necessarily a cash expenditure. The [exact screening provision](/bill/safety/text/) provides context for why rejection and product condition cannot be ignored. The study should retain continuing refrigeration, packaging and other required costs rather than attribute every handling difference to washing."
    ],
    [
      "Consumer evidence",
      "The [consumer research instrument](/economics/intelligence/measurement/consumer/) asks neutral hypothetical questions and includes no preference, neither and uncertainty as possible responses. A stated preference is not a purchase, and willingness to pay depends on the price comparison and product description. A reviewed design should avoid framing one product as safer without evidence, randomize presentation where appropriate and account for the recruitment mechanism. A representative inference requires a defensible sampling design and treatment of nonresponse. The website does not collect personal information, and any future research involving participants would require appropriate ethical, privacy and methodological review before implementation."
    ],
    [
      "Analysis and publication protocol",
      "Before examining outcomes, specify the calculation rules, missing-data treatment, units and comparisons. Document assumptions, distinguish observed values from hypothetical scenarios and retain adverse or null findings. Report variability across farms and uncertainty rather than only a favorable average. The [economic working paper source register](/legislators/papers/economics/sources/) provides the existing economic research foundation but does not contain a completed Arkansas field experiment. Independent reviewers should assess measurement reliability, generalizability and the feasibility of the proposed design. No measured washing savings, statewide demand estimate or causal policy effect is claimed. The deliverable is a reproducible research method and a clear statement of the evidence still required."
    ],
    [
      "Zero volume and denominator discipline",
      "If no dozens shift, incremental per-dozen savings and labor value are zero, but a committed transition cost can still produce negative cash. A break-even price per shifted dozen is undefined in that case. A batch study should retain zero-sales observations rather than drop them and thereby select successful transactions. The [producer observation worksheet](/economics/intelligence/measurement/producer/) should distinguish missing records from observed zeros and distinguish sunk spending from incremental commitments."
    ]
  ],
  "/economics/intelligence/fiscal/": [
    [
      "Fiscal impact is a different question",
      "A producer's private compliance costs and an agency's public expenditure are not interchangeable. The proposed state legislation may affect administrative activities, but the current record contains no official proposal-specific fiscal estimate. The Arkansas Bureau of Legislative Research describes its role in preparing fiscal impact statements; that role description was reopened during this pass and is not itself an estimate. The [economic working paper source register](/legislators/papers/economics/sources/) preserves the related source trail. A credible fiscal analysis must identify the actual implementing authority, baseline activities and changes attributable to the proposal. Unknown resource requirements must not be treated as zero simply because no figures have been supplied."
    ],
    [
      "Separate initial and recurring activity",
      "The archived fiscal worklist identifies three potential one-time activities: rulemaking, guidance and training. Five recurring categories concern permits, inspection, inquiries, incident response and maintenance of guidance. These are research questions, not a declaration that all eight will require new spending. The [exact rulemaking provision](/bill/rules/text/) supplies the proposed legal context. The appropriate counterfactual is the agency's existing workload, not an imaginary agency with no current responsibilities. Some tasks may be absorbed by existing resources, while others may require additional time. Neither outcome can be assumed without an authoritative assessment."
    ],
    [
      "Reproducible cost equation",
      "For an applicable activity, net incremental cost equals incremental hours multiplied by a loaded hourly cost, plus other incremental expenses, minus verified offsets. For illustration, ten additional hours at $40 per hour and $100 in other costs, offset by $50 of verified savings, would yield $450. None of these example inputs is an Arkansas agency observation. The result must be assigned to the correct period, and one-time costs must not be added to annual costs without a stated time horizon. The existing fiscal completeness model leaves the total null whenever applicable inputs or verified sources are missing."
    ],
    [
      "Legal scope and workload",
      "The [handler permit record](/legislators/legal/state/209/) and [inspection fee record](/legislators/legal/state/215/) identify unresolved legal questions relevant to the administrative baseline. A change in sales eligibility does not establish a particular change in permits, fee revenue or inspection visits. The [enforcement authority record](/legislators/legal/state/214/) likewise identifies a distinct legal inquiry. Estimating workload requires assumptions about actual participation, administrative responsibilities and frequency of activities. The inventory bounds describe a possible statistical population but do not identify the number of new regulated transactions. A fiscal model must avoid using every small-flock farm as an assumed applicant."
    ],
    [
      "Uncertainty and incident response",
      "Potential costs associated with complaints or incident investigation depend on frequency, severity and response requirements. The [shell-egg outbreak evidence record](/research/studies/sci-018/) documents an investigation, not a forecast of incidents under the proposed route. It cannot justify a projected number of outbreaks or a monetized change in illness risk. A defensible fiscal assessment should distinguish known obligations, contingent activities, uncertain unit costs and documented offsets. Sensitivity analysis can illustrate the implications of alternative assumptions, but it cannot transform unsupported assumptions into measured expectations. Public costs and private savings should remain separate throughout the presentation."
    ],
    [
      "Current disposition",
      "All eight fiscal tasks retain unmeasured status in the original dataset, with no verified complete input sets. The one-time and recurring totals are therefore unknown. The [producer observation worksheet](/economics/intelligence/measurement/producer/) addresses private producer observations and cannot fill the public agency worksheet. Obtain an official interpretation of responsibilities, actual baseline workload, incremental resources and lawful fee treatment before producing a proposal-specific fiscal estimate. Record the source and date of each verified input and retain unresolved fields explicitly. No official request, fiscal approval, cost-neutrality conclusion or net public benefit has been established by the project. Independent review remains necessary."
    ],
    [
      "Completeness is not a zero-cost assumption",
      "An illustrative verified one-time task costing $450 cannot establish a complete one-time total when another task remains unmeasured. Even a complete recurring estimate does not establish the initial implementation cost. The fiscal model therefore reports period-specific completeness and leaves incomplete totals null. The [exact rulemaking provision](/bill/rules/text/) helps identify which activities require agency confirmation; no hypothetical task value is an official fiscal estimate."
    ]
  ],
  "/arkansas/atlas/distribution/": [
    [
      "Two denominators describe different structures",
      "The statewide layer inventory table provides both the number of farms in each band and the number of layers those farms report. These are distinct measures of agricultural structure. In 2022, 4,092 of 4,525 Arkansas farms with layers were in the first three inventory bands. Their share of reporting farms is 90.43 percent. Those same bands contain 93,745 of 14,421,929 layers, or 0.65 percent of the statewide inventory. The [county source and methodology](/arkansas/counties/method/) describes the county table transcription and reconciliation. The concentration of hens and the prevalence of small inventories can coexist without contradiction."
    ],
    [
      "Reproduce the band aggregation",
      "The one-to-49 band accounts for 3,734 farms and 61,403 layers. The 50-to-99 band reports 265 farms and 16,820 layers. The 100-to-399 band reports 93 farms and 15,522 layers. Adding these figures reproduces the 4,092 farm and 93,745 layer totals. Dividing the layer total by the farm total gives approximately 22.91 layers per reporting farm within the combined bands. This is an aggregate mean and not the median or typical flock. The distribution within each band is not provided by these totals, and the mean cannot identify individual operations."
    ],
    [
      "Concentration and the upper bands",
      "The 20,000-to-49,999 band contains 232 farms and 6,912,429 layers. This is 5.13 percent of farms with layers and 47.93 percent of reported layers. The four farms in the open-ended 100,000-or-more band contain 3,752,458 layers in aggregate. These observations characterize the distribution of inventory across published size classes. They do not measure individual business market shares or the concentration of shell-egg sales. The data must not be used to identify particular producers, infer their prices, or assume that all their output serves the same product market."
    ],
    [
      "The mixed threshold band",
      "The 400-to-3,199 band crosses the proposed cutoff and cannot be assigned wholesale to either side. Its eight farms and 6,800 layers permit a feasible count bound but not an exact classification. The [threshold arithmetic narrative](/economics/intelligence/evidence/threshold/) explains the integer constraint and the [exact eligibility wording](/bill/eligibility/text/) identifies additional conditions. The smaller 1-to-399 group is therefore useful as a consistently measured census category, not as the complete eligible population. The distinction should remain visible in chart captions, county summaries and legislative briefings, especially when comparing regions with different inventory structures."
    ],
    [
      "County composition and aggregation",
      "The county dataset contains 75 records, and the three small-band farm counts reconcile to the statewide totals. A county's share of its own layer farms is different from its share of statewide small-flock farms. These percentages answer different questions and should not be ranked interchangeably. Withheld layer counts remain unknown rather than being set to zero or distributed among counties. The [county source and methodology](/arkansas/counties/method/) identifies the source conventions. County farm counts can be aggregated using the published definitions, but a withheld inventory value prevents an exact local layer-share calculation unless an independently published total supports it."
    ],
    [
      "Policy interpretation and limits",
      "A large proportion of farms in smaller inventory categories does not demonstrate that most eggs are produced by those farms, and a small inventory share does not establish their economic insignificance. The proposed route concerns a defined transaction rather than the entire egg market. The [producer observation worksheet](/economics/intelligence/measurement/producer/) provides a way to measure farm-level handling costs separately. No inference about producer demographics, political support, sales activity or consumer demand is justified by the inventory bands alone. Retain the original census year and source, and recheck detailed tables when access is restored. Independent review remains outstanding."
    ],
    [
      "Compare concentration on matched denominators",
      "The three smaller bands contain 90.43 percent of reporting farms but only approximately 0.65 percent of reported layers. Their aggregate mean is about 22.9 layers per reporting farm; the remaining 433 farms average about 33,090 layers. Neither mean reveals a median or individual flock. The [county source and methodology](/arkansas/counties/method/) preserves confidentiality and prevents converting suppressed inventory values into invented local estimates."
    ]
  ],
  "/arkansas/atlas/history/": [
    [
      "Two snapshots, not an annual time series",
      "The 2017 and 2022 Census of Agriculture observations provide comparable statewide inventory measures at two reference points. They do not describe every intervening year or track the same operations longitudinally. The [economic working paper source register](/legislators/papers/economics/sources/) retains the Table 30 source trail. The individual table PDF was inaccessible in this pass, so the detailed historical values retain their earlier visual-verification status. The correct interpretation is descriptive change between published observations, not a forecast or a causal effect of a policy. No verified county-level 2017 dataset is presently included in the atlas, which limits the geographic resolution of historical comparison."
    ],
    [
      "Changes in farm counts",
      "The statewide count of farms with layers increased from 4,249 to 4,525, a difference of 276 and a 6.50 percent increase. The first three size bands in 2017 contained 3,463, 326 and 90 farms, totaling 3,879. The corresponding 2022 total is 4,092, an increase of 213 or 5.49 percent. Each calculation divides the change by the 2017 baseline. The change in the combined category does not establish the number of new farms, because exits, entries and movements between bands can all affect the net count."
    ],
    [
      "Composition within smaller bands",
      "The 1-to-49 band increased from 3,463 to 3,734 farms, or 7.83 percent. The 50-to-99 band declined from 326 to 265, or -18.71 percent. The 100-to-399 band increased from 90 to 93, or 3.33 percent. These different directions show why the combined small-flock total does not capture all structural change. A farm might cross a band boundary without entering or exiting agricultural activity. The published cross-sectional totals cannot distinguish such movement from changes in the reporting population. Avoid assigning a reason to a change without corroborating evidence."
    ],
    [
      "Changes in layer inventory",
      "Total reported layers increased from 12,285,533 to 14,421,929, a difference of 2,136,396 and a 17.39 percent increase. The number of farms and the number of birds have different denominators and growth rates. The share of farms in the combined smaller bands changed from 91.29 percent to 90.43 percent. These figures describe composition within the population of farms reporting layers. They do not measure annual egg output, market value, or the relative change in shell-egg sales. The [statewide distribution analysis](/arkansas/atlas/distribution/) addresses the 2022 inventory structure in greater detail."
    ],
    [
      "Limits of geographic interpretation",
      "The [county source and methodology](/arkansas/counties/method/) explains the 2022 county inventory source and the treatment of suppressed layer totals. It would be inappropriate to assign the statewide growth rate to every county or generate historical county counts by multiplying 2022 records by a statewide adjustment factor. Local changes could differ substantially in direction and magnitude. A future verified historical county dataset would need consistent definitions, coverage and source treatment before comparisons are made. Until then, county pages should identify their 2022 reference year and avoid implying a local trend from a single observation. No individual producer histories can be reconstructed from these aggregates."
    ],
    [
      "Legislative relevance and reproducibility",
      "The historical inventory series provides context for the agricultural population to which the proposal might be relevant. It does not demonstrate increasing demand for unwashed eggs or establish that the proposed change would alter farm numbers. The [exact eligibility provision](/bill/eligibility/text/) defines a narrower legal inquiry than the census category. Reproduce each percentage with the archived values and retain the baseline and reference years alongside the calculation. Independent economic review should evaluate any further interpretation and identify additional evidence needed for causal or predictive analysis. The current atlas remains a descriptive inventory resource, not a projection of future adoption or sales."
    ],
    [
      "Separate extensive and intensive changes",
      "Between the two archived census snapshots, reporting farms rose from 4,249 to 4,525, approximately 6.50 percent, while layers rose from 12,285,533 to 14,421,929, approximately 17.39 percent. The smaller-band count rose from 3,879 to 4,092, approximately 5.49 percent. These are aggregate changes, not matched farm histories. The [exact eligibility provision](/bill/eligibility/text/) cannot be applied retrospectively to infer individual producer participation."
    ]
  ]
};
