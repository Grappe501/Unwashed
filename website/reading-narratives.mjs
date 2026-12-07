// UE-070: narrative depth, not a mandatory navigation sequence.
// Editorial summaries of the versioned project draft and dated research;
// the exact draft and original source records remain canonical.
export function createReading({esc,link}){
 const inline=value=>String(value).split(/(\[[^\]\n]+\]\(\/[^)\s]+\))/g).map(part=>{
  const m=part.match(/^\[([^\]]+)\]\((\/[^)\s]+)\)$/);
  return m?link(m[2],m[1],'reading-link'):esc(part);
 }).join('');
 const para=text=>'<p>'+inline(text)+'</p>';
 const article=(sections,kind='')=>'<article class="narrative-reading '+esc(kind)+'" aria-label="Explanatory narrative">'+sections.map(([title,...paragraphs])=>(title?'<h2>'+esc(title)+'</h2>':'')+paragraphs.map(para).join('')).join('')+'</article>';
 return {inline,para,article};
}
// UE-074 — 30,000 ft: Grade 8 editorial target; human acceptance pending.
export const homeStory=[
  [
    "It starts with a carton of eggs.",
    "Imagine stopping at a farm stand on your way home. You find a carton of eggs from chickens raised on a local farm. Some eggs have been washed. Others have not. You want to know what you are buying and whether it has been handled safely.",
    "The proposed Arkansas Unwashed Egg Consumer Choice Act asks a simple question: Can small farms offer both kinds of eggs directly to their customers while protecting public health? The [proposed change to Arkansas law](/bill/) is meant to address that question. It is a draft for discussion, not a law that has passed."
  ],
  [
    "Why does the law matter?",
    "One part of Arkansas egg law sets conditions for stores that buy eggs from small farms. It says the eggs must be washed and clean. That is not the same as a ban on all farm sales. The draft would keep that part of the law and add a clear way for certain farms to sell washed or unwashed eggs straight to households.",
    "A farmer who owns fewer than 700 hens could sell eggs from that farmer's own Arkansas flock under the new rules. The eggs could be sold at the farm, at a farm stand, at a farmers' market or by direct delivery within Arkansas. This part of the proposal would not cover sales to stores for resale or to restaurants. Our [research on the current law](/research/) explains what we know and what still needs to be checked."
  ],
  [
    "What would this mean for my family?",
    "The choice would be yours. Unwashed eggs would need a clear label before you buy them. Farmers would still need to check eggs for damage, use clean cartons, keep eggs cold and keep records of the eggs they sell.",
    "Every egg has a thin outer coating called the cuticle, or bloom. It helps protect the shell. But even a clean egg can carry harmful germs such as Salmonella. Washing can also reduce germs when done properly. The [science of egg safety](/safety/) helps explain why neither washing nor the natural coating alone can guarantee a safe egg. Keep eggs cold at home and handle them safely."
  ],
  [
    "What would this mean for a small farm?",
    "Some farms wash eggs by hand. One farmer reports spending 30 to 60 seconds on each egg. At 200 eggs a day, that adds up to 100 to 200 minutes of washing alone. That is one example, not a study of all Arkansas farms. Learn more about [the time and cost of raising and selling eggs](/economics/).",
    "In 2022, the farm census counted 4,092 Arkansas farms with 1 to 399 laying hens. Not all of them sell eggs. Even so, those figures help us understand the role of [small flocks in Arkansas agriculture](/arkansas/)."
  ],
  [
    "Where do we go from here?",
    "This proposal is still being studied. We do not yet know its full effect on farm costs or public health. It has not been filed or passed. Outside legal and food safety experts have not completed their reviews.",
    "Anyone can read the [complete draft](/bill/full-text/). Our [guide for citizens](/citizens/) explains the issue in daily life. The [research for lawmakers](/legislators/) includes the sources and questions behind the draft. You can also [read more about how the issue fits together](/overview/). Current law remains in effect."
  ]
];
export const overviewStory=[
  [
    "From the farm to your table",
    "A carton of eggs is the end of a long process. A farmer cares for the flock, gathers eggs, checks the shells, packs them and gets them to a buyer. Each step takes time. Each step can also affect food safety.",
    "Arkansas farms and families need clear rules for that process. The [proposed law](/bill/) would add a way for certain small farms to sell their own washed or unwashed eggs to households. The goal is a choice within clear rules, not a choice between rules and no rules."
  ],
  [
    "Why write a new part of the law?",
    "The current law has a special section for stores buying eggs from farms with fewer than 700 hens. That section requires eggs to be washed and clean. Our project has not found that section to be a clear rule for every kind of sale straight to a household. It is not proof that all direct farm sales are banned.",
    "The main draft would keep the existing section and add a new one for direct household sales. Other ideas under review would change the existing section or look at future sales to stores. Those are separate ideas. Read the [three ways the law could change](/bill/options/) and the [research behind them](/research/)."
  ],
  [
    "Who could use the new rules?",
    "The main draft sets a limit of fewer than 700 hens. A farmer would need to count hens across all places where that farmer raises chickens. The eggs would have to come from the farmer's own Arkansas flock. The buyer would need to be buying for personal or household use.",
    "Arkansas has many farms with small flocks. The 2022 farm census found 4,092 farms with 1 to 399 laying hens. The census cannot tell us exactly how many farms meet the proposed limit or sell eggs. Explore [the Arkansas farm numbers](/arkansas/) to see what they do and do not tell us."
  ],
  [
    "What would keep eggs safe?",
    "The draft would require clean eggs with intact shells, checks for damaged eggs, clean cartons, clear labels and cold storage. The carton would tell you if the eggs were unwashed. Farmers would keep records so that affected batches of eggs could be found if a problem arose.",
    "Eggs have a thin outer layer called the bloom. It helps protect the shell, but it cannot stop every germ. A clean egg can still carry Salmonella. The draft keeps food safety rules in place. Our [food safety research](/safety/) explains the evidence on washing, shell protection and cold storage."
  ],
  [
    "Why does time matter on a farm?",
    "If a farmer needs 30 to 60 seconds to wash each egg by hand, washing 100 eggs could take 50 to 100 minutes. The farmer still needs time to gather, check, pack and chill the eggs. Some farms use machines, and costs vary. Our [farm cost research](/economics/) looks at these differences without claiming a set amount of savings."
  ],
  [
    "What happens before the law can change?",
    "The draft has not been filed or passed. The people who write and review laws would need to check how it fits with other laws and rules. Food safety experts would need to review the risks and the proposed ways to address them. The draft calls for clear rules and guides for farms and buyers.",
    "The [lawmakers' research center](/legislators/) brings those questions and sources together. The [citizen learning center](/citizens/) explains what they mean for families. Read the [actual draft language](/bill/full-text/) at any time. Current law still applies."
  ]
];
// UE-075: complete primary narratives, editorial Grade 9–10 target.
export const billStory=[
  [
    "A separate route, not a repeal of egg law",
    "The preferred draft of the Arkansas Unwashed Egg Consumer Choice Act would add a new way for qualifying farmers to sell their own eggs to household customers. It would leave the existing retailer-purchase provision in place. This matters because that provision requires eggs to be washed and clean; it does not, by itself, establish a blanket ban on every type of direct farm sale.",
    "The draft would clarify a particular kind of transaction. A farmer sells eggs from the farmer’s own flock, and an individual buys them for personal or household use. The [eligibility and sales-channel explanation](/bill/topics/access/) covers who could use this route, what counts as a direct sale and which transactions are excluded."
  ],
  [
    "Which farms and sales would qualify?",
    "Under the preferred draft, a producer must own fewer than 700 hens. Hens owned across production locations count toward that limit, and a commonly controlled flock cannot be divided to evade it. The eggs must come from the producer’s own Arkansas flock. The proposed route covers sales at the farm, farm stands, farmers’ markets and direct delivery within Arkansas. It excludes sales for resale, restaurant and institutional food service, interstate sales and eggs from another producer.",
    "These boundaries are important. A household purchasing two dozen eggs at a market is a different transaction from a grocery store buying eggs to resell. The [producer eligibility provision](/bill/eligibility/) explains the threshold and the remaining questions about how it would be applied."
  ],
  [
    "Choice comes with responsibilities",
    "A farmer could choose to wash eggs or sell qualifying eggs unwashed. Under either choice, eggs sold through the new route would have to meet the [proposed food-safety safeguards](/bill/topics/standards/). Shells must be clean and intact, eggs must be screened for damage and inedibility, and containers must be clean and suitable.",
    "A carton would identify unwashed eggs before purchase and say ungraded when applicable. The producer’s identity, quantity, packing date and required handling information would help customers understand what they are buying. Read the [packaging and disclosure provisions](/bill/packaging/) for the details. Ungraded is not a claim of superior quality or safety.",
    "Eggs would be kept at an ambient temperature of 45°F or below from packing through transfer to the customer, subject to applicable law. At home, FDA guidance recommends 40°F or below. These are separate requirements and recommendations. The draft also calls for batch records retained for two years so affected eggs can be identified during an investigation. It does not itself require household buyer identities."
  ],
  [
    "What could change for farmers and customers?",
    "The ability to offer qualifying unwashed eggs could change the steps a farmer uses to prepare a carton. It would not remove the need to collect, inspect, sort, pack, refrigerate or track eggs. The [farm economics research](/economics/) distinguishes possible changes in labor from actual cash savings. No statewide savings or consumer price effect has been measured.",
    "A customer would have an additional choice under the proposed route, not a guarantee that one washing method is safer than another. The [food-safety evidence](/safety/) explains why a clean shell alone cannot establish safety."
  ],
  [
    "How would the proposal become workable law?",
    "The [implementation and oversight provisions](/bill/topics/implementation/) call for conforming rules and guidance for producers and consumers. Existing lawful enforcement and disease-control measures would remain available. The proposed January 1, 2028 operative date is provisional and needs legal review.",
    "There are [three alternative approaches](/bill/options/), not three parts of a single proposed act. Option B is the preferred working draft. Option A would change the existing retailer-purchase provision; Option C explores a later retail extension and is not drafted for filing. The [complete working draft](/bill/full-text/) includes the exact wording and unresolved decisions. Check the [legislative status record](/bill/status/) for the dated filing research. No bill number or sponsor has been confirmed, the proposal is not enacted, and independent legal and food-safety review remains outstanding."
  ]
];
export const topicStories={
 access:[
  ['Who would be allowed to use the proposed route?',
   'The preferred draft would allow an Arkansas producer owning fewer than 700 hens to sell eggs from that producer’s own Arkansas flock directly to an individual buying for personal or household consumption. It expressly includes on-farm sales, farm stands, farmers’ markets and direct delivery within the state. Read the [producer eligibility provision](/bill/eligibility/) for the existing statutory context and a practical example.',
   'The threshold is not a separate allowance for each location. The [definitions](/bill/definitions/) would count hens owned across production locations and prohibit splitting a commonly controlled flock to evade the limit. Unwashed eggs are defined by the absence of wet washing, rinsing, immersion or liquid cleaning or sanitizing after laying. The draft does not resolve every possible dry-cleaning practice.'],
  ['Where does direct selling stop?',
   'The proposed buyer is the ultimate household consumer, not an intermediary purchasing eggs for resale. The [excluded transactions](/bill/limits/) include restaurants, institutional food service, interstate sales and eggs from another producer. These exclusions distinguish the preferred proposal from the separate [retail extension concept](/bill/options/).',
   'A 50-hen farm selling its own eggs to households at a market illustrates the intended sales pathway. It would still need to meet all applicable permits and the [proposed food-safety safeguards](/bill/topics/standards/). This example illustrates the draft only; it does not authorize sales today.']
 ],
 standards:[
  ['A choice about washing is not a choice about safety',
   'The proposed unwashed option requires [visible cleanliness and intact shells](/bill/safety/). Eggs would be screened for cracks, leakage and inedibility using methods consistent with applicable standards. A visibly soiled or cracked egg would not meet the draft. A clean shell alone cannot establish that an egg is free of Salmonella.',
   'The project’s [research on the natural cuticle](/safety/bloom/) examines a biological barrier and how washing processes can affect it. That evidence does not establish that all unwashed eggs are safer than washed eggs. Food handling and pathogen risk need separate consideration.'],
  ['What the buyer would see on the carton',
   'Under the draft, an egg carton must be clean and suitable for the product. The [packaging and disclosure provision](/bill/packaging/) specifies washing status, ungraded status where applicable, producer identity, quantity, packing date and applicable safety statements. Reused cartons would need prior identifying information removed.',
   'The [grading and truthful-label provision](/bill/grading/) would allow a qualifying carton to be sold without a grade or size designation if it is labeled ungraded. It would not allow unsupported claims of Grade A, freshness or fitness.'],
  ['What happens between packing and delivery?',
   'The proposed [refrigeration requirement](/bill/refrigeration/) sets a 45°F ambient ceiling from packing until transfer and calls for dry delivery, subject to applicable state and federal law. It is distinct from the FDA recommendation of 40°F or below in the household.',
   'The [traceability requirement](/bill/records/) would have the producer keep batch-level packing and sale records for two years. The aim is to identify affected batches during a food-safety investigation. The clause does not itself require individual purchaser identities. Record duration and implementation costs remain open for review.']
 ],
 implementation:[
  ['From a proposed statute to usable instructions',
   'A legislative change would need to be reflected in the administrative requirements that producers and regulators follow. The draft’s [rulemaking provision](/bill/rules/) calls for conforming rules, consistent with federal law, and prevents wet washing being required solely because eggs are sold under the compliant unwashed route.',
   'This would not remove enforcement. Lawful disease-control orders, stop-sale actions and responses to actual contamination or food-safety violations remain available under the proposal. The [implementation section](/bill/implementation/) directs coordination between the relevant agencies on rules and producer and consumer guidance.'],
  ['When could any of this happen?',
   'The draft’s [effective-date section](/bill/effective-date/) distinguishes the start of implementation work from the date on which the new sales provision would become operative. January 1, 2028 is provisional and subject to counsel review.',
   'Until a bill is enacted and becomes operative, existing law remains in effect. The [official filing-status research](/bill/status/) is a dated project record rather than a live legislative feed. The [complete working text](/bill/full-text/) includes unresolved decisions on rulemaking, dates and other implementation details.']
 ]
};
export const sectionContext={
 eligibility:['Why it matters to the buyer and the producer','The distinction between an own-flock household transaction and an intervening purchase for resale determines whether the proposed new route could apply. A person buying a carton for breakfast and a business buying stock for resale would not be treated the same under this provision. The [excluded sales channels](/bill/limits/) and [producer definitions](/bill/definitions/) explain the boundaries.'],
 definitions:['Why the definitions matter','A definition tells both parties what the label and the sales route actually mean. For the proposed unwashed category, the definition focuses on wet treatment after laying; it is not a statement about a shell’s microbial condition. The [cleanliness provision](/bill/safety/) and [labeling provision](/bill/packaging/) deal with those separate obligations.'],
 safety:['Why cleanliness and microbial safety are separate','A household can observe dirt or cracks on an egg, but cannot determine Salmonella absence from appearance. That is why the draft combines visible cleanliness with defect screening and other [handling and refrigeration safeguards](/bill/refrigeration/). The [scientific evidence](/safety/science/) explains what shell-barrier and storage studies can and cannot establish.'],
 packaging:['What the consumer would know before paying','Disclosure is meaningful only if the buyer can see it before purchase. Under the proposal, unwashed and ungraded status would be stated where applicable, along with producer and packing information. The [grading rules](/bill/grading/) address the limits of what the label may claim; [batch records](/bill/records/) address tracing the eggs after sale.'],
 refrigeration:['What the temperatures mean in practice','The 45°F ambient ceiling in the proposed sales route refers to the environment from packing through transfer to the household, subject to applicable requirements. It is not a recommendation to store eggs at 45°F at home. The [household refrigeration guidance](/safety/storage/) cited by the project recommends 40°F or below.'],
 records:['Why a batch record matters','If a food-safety investigation needs to identify eggs packed or sold during a particular period, date, quantity and channel records can help narrow the affected batches. The proposed clause does not itself require a list of household purchasers. The [packaging provision](/bill/packaging/) supplies related information on the carton, while the [implementation discussion](/bill/implementation/) considers administrative work.'],
 grading:['What ungraded means for the consumer','The draft would permit qualifying eggs without a grade or size assignment when properly labeled ungraded. That is a disclosure about classification, not a promise that the eggs are safer, fresher or superior. The [cleanliness and screening requirements](/bill/safety/) and [carton disclosure](/bill/packaging/) would continue to apply.'],
 limits:['Why the proposal distinguishes household and business purchases','The new route is defined around the end household buyer. A restaurant preparing meals or a store buying for resale falls outside that route. The [alternative policy approaches](/bill/options/) show why the narrower working draft is not the same as a general retail extension. Existing applicable requirements remain separate.'],
 rules:['What a rule would do after enactment','A rule would explain how the statute is implemented in practice, including the conditions producers must meet. The draft would prevent a blanket wet-washing requirement solely for compliant eggs under the new route, but retain lawful enforcement powers. The [implementation section](/bill/implementation/) and [effective-date section](/bill/effective-date/) explain the timing.'],
 implementation:['Why implementation needs to precede reliance on a new law','A farmer needs usable instructions about applicable requirements, and a household needs accurate information about what the new route means. Coordinated guidance is part of the draft’s implementation approach. The [rulemaking provision](/bill/rules/) and [provisional operative date](/bill/effective-date/) remain subject to independent review.'],
 'effective-date':['Why the operative date is not a promise','Even if the proposal were enacted, the operative date would need to allow for applicable legal and administrative requirements. The working date is explicitly provisional. The [rulemaking process](/bill/rules/) and [legislative status record](/bill/status/) help distinguish a discussion draft from a change that producers could lawfully rely on.']
};
export const hubStories={
 "/research/":[
  [
    "Research should answer questions, not merely support a position",
    "This library brings together scientific evidence, agricultural data and legal sources so readers can evaluate the proposed law. Its purpose is to examine whether the draft addresses a real problem, whether its safeguards are appropriate and what uncertainties remain. A study that supports one part of the proposal does not necessarily support every provision.",
    "The project currently contains 24 scientific evidence records and 13 claim assessments. These include agency guidance, research papers and records with limited access to full methods. They are an organized evidence inventory, not a systematic review or an independent assessment of the safety of the proposed Arkansas sales route."
  ],
  [
    "What can a scientific study establish?",
    "Research on eggs can measure shell structure, weight loss, internal quality, spoilage, bacterial presence or other outcomes. These measurements answer different questions. For example, an egg that retains good physical quality during storage is not necessarily free of harmful bacteria. The [scientific studies](/research/studies/) show the study designs, reported findings and limitations.",
    "Some experiments report changes in the cuticle after washing, while another evaluated washing method found no irreversible damage. Proper commercial washing can also reduce bacterial contamination. The results depend on the procedures and conditions studied. The [claim assessments](/research/claims/) identify which conclusions are supported, qualified or unresolved, rather than treating every favorable finding as proof."
  ],
  [
    "Why compare sales routes rather than just states?",
    "The rules in another state may depend on flock size, the buyer, the place of sale, grading or packaging requirements. A state may allow one kind of transaction while restricting another. A processor purchasing eggs is not the same as a household buying a carton at a farm stand.",
    "The [state comparison research](/research/states/) screens all 50 states. Eighteen have a scoped washing classification and 32 remain unresolved. None has completed independent legal review. These figures describe research progress, not a count of states that authorize the proposed Arkansas route. An unresolved classification does not mean a state prohibits or allows a particular transaction."
  ],
  [
    "How does the law fit with the evidence?",
    "A proposed amendment must be read alongside the statute it changes, the related state rules and any applicable federal requirements. The [legal source library](/research/legal/) provides access to the legal research, while the [legislative crosswalk](/legislators/legal/) identifies provisions that could interact with the draft. Some consolidated statutory text and agency interpretations still need independent verification.",
    "The legal question is separate from the scientific question. A sales practice allowed elsewhere is not proof of safety under Arkansas conditions. Similarly, an experiment conducted under controlled conditions does not automatically establish the correct legal standard."
  ],
  [
    "Follow the evidence to its source",
    "The [research relationship explorer](/research/discovery/) connects claims, studies and unresolved questions. These connections help readers trace an argument back to its evidence and identify contrary findings. The [working research papers](/legislators/papers/) provide longer analyses of the same issues. Readers can examine the underlying records at any time. The project is a discussion-draft research resource; independent review remains outstanding."
  ]
],
 "/safety/":[
  [
    "Clean eggs and safe eggs are related, but not identical",
    "Food safety begins before a carton reaches a customer. Conditions in the flock, collection, handling, storage and preparation can affect risk. A shell that looks clean and intact may still carry Salmonella. Neither an unwashed egg nor a washed egg should be treated as guaranteed free of harmful bacteria.",
    "The proposed law would create a choice about washing under specified conditions, not a choice about whether food-safety rules apply. Its [safeguard provisions](/bill/topics/standards/) include cleanliness, screening, labeling, refrigeration and records. The question for review is whether those controls are appropriate for the proposed route."
  ],
  [
    "What does the natural coating do?",
    "An eggshell has a thin outer layer called the cuticle, often called the bloom. It contributes to the shell’s natural barrier by covering parts of its surface and helping protect pores. Coverage can vary between eggs. This barrier is one factor in egg protection, not a guarantee that bacteria cannot enter or be present.",
    "The [natural cuticle research](/safety/bloom/) explains how scientists study shell structure and protection. Some washing experiments find reduced cuticle coverage, while other evaluated methods do not show irreversible damage. These findings depend on the conditions used. A claim about shell structure alone cannot tell us the actual risk of illness for a household."
  ],
  [
    "Why washing method matters",
    "Commercial processing can include several steps, and properly controlled washing can reduce bacteria on the shell. Results obtained with one process cannot be assumed for a different wash method or a small farm with different equipment. Unwashed eggs also need careful collection and handling.",
    "The [scientific evidence center](/safety/science/) examines both favorable and unfavorable findings, including studies of bacterial adherence, contamination and storage. Measurements of bacteria on a shell, detection inside an egg and actual human illness are different outcomes. There is no established comparative illness-risk estimate for the proposed Arkansas direct-sales route."
  ],
  [
    "Keep the cold chain in perspective",
    "Refrigeration helps maintain egg quality and is an important part of safe handling. The preferred draft proposes an ambient maximum of 45°F from packing through transfer to the consumer, consistent with applicable law. FDA household guidance recommends storing eggs at 40°F or below. The [refrigeration and storage research](/safety/storage/) explains why those two numbers refer to different contexts.",
    "Long storage experiments sometimes report physical quality or spoilage results over many weeks. They should not be used to set household storage limits. The absence of visible spoilage is not proof that an egg is free of pathogens."
  ],
  [
    "What would the farmer and household need to do?",
    "Under the draft, a producer would screen eggs, reject eggs that fail the proposed requirements, use suitable containers, identify washing status and maintain applicable refrigeration and handling information. At home, follow FDA guidance: refrigerate eggs at 40°F or below, cook eggs thoroughly and use pasteurized eggs for dishes in which eggs remain raw. The [safe-handling explanation](/safety/handling/) separates the draft requirements from consumer advice.",
    "The [safeguard appraisal](/safety/appraisal/) identifies the purpose of proposed controls, the remaining risks and the questions that an independent specialist should examine. It does not establish that the proposed safeguards are sufficient or that washed and unwashed eggs have equal safety. Current law and food-safety guidance remain in effect."
  ]
],
 "/economics/":[
  [
    "What does it take to put eggs in a carton?",
    "A small farm has work to do long before the first egg is sold. Feed, flock care, housing, nest management and collection all take resources. Eggs then need to be inspected, sorted, packed, stored and delivered or sold. The time needed for each task depends on the farm and the equipment it uses.",
    "The proposed law could change whether a qualifying farmer chooses to wash eggs for direct household sales. That choice may change some production steps. It would not make the other tasks disappear, and it could introduce or change costs for screening, labels, refrigeration and records."
  ],
  [
    "The time involved in hand-washing",
    "One producer reports that washing an egg by hand takes 30 to 60 seconds. At 200 eggs a day, washing alone would take 100 to 200 minutes. At 100 eggs a day, it would take 50 to 100 minutes. Those are calculations based on the producer’s estimate, not a measurement of the average Arkansas farm.",
    "The [hand-washing labor example](/economics/hand-washing/) lets readers change the number of eggs, seconds per egg, working days and labor value. A farmer who uses a washing machine may have a very different result. A farm that already sells legally through a different route may also have different circumstances."
  ],
  [
    "Time saved is not always money saved",
    "If a farm pays someone by the hour, a reduction in paid work might lower expenses. If the owner does the work, the value may instead come from having more time for other farm tasks. That value is real to the owner but should not automatically be counted as a reduction in cash expenses.",
    "The [production cost research](/economics/costs/) considers washing labor, water, supplies and equipment alongside possible additional costs and rejected eggs. A useful economic estimate compares the same farm under two clearly described sets of assumptions. It does not count all washing time as guaranteed savings."
  ],
  [
    "Would people buy these eggs?",
    "Consumer choice matters only if customers want the product under the actual sale conditions and price. The project has not measured statewide demand for unwashed eggs or shown that buyers would pay more. A preference expressed in a conversation may not translate into a purchase.",
    "The [consumer demand research](/economics/demand/) describes a proposed measurement approach, not collected survey responses. It asks about actual buying patterns, preferences, prices and concerns. The website is not collecting those responses."
  ],
  [
    "From an example to a statewide estimate",
    "Arkansas has thousands of farms with small flocks, but an inventory count is not a count of egg sellers. We would need information on participating farms, sales volume, current washing practices, prices and added compliance costs to estimate the statewide effect. The [Arkansas farm data](/arkansas/) explain the limits of the available numbers.",
    "The [economic research center](/economics/intelligence/) separates published data, illustrative budgets, scenarios and future measurement tasks. The [farm economics calculator](/economics/calculator/) is an optional tool for exploring assumptions. It can show an adverse result as well as a favorable one depending on the inputs. No statewide savings, consumer price reduction or official fiscal impact has been established."
  ]
],
 "/arkansas/":[
  [
    "What does Arkansas’s egg economy look like?",
    "Arkansas agriculture includes both large poultry operations and farms with much smaller flocks. Understanding the difference matters because the preferred working draft addresses qualifying own-flock sales to households rather than the entire commercial egg industry. Statewide egg production and the number of small farms answer different questions.",
    "The 2022 Census of Agriculture reported 4,525 Arkansas farms with laying hens. Of these, 4,092 reported between 1 and 399 layers. A farm can have laying hens without selling eggs. The [small-flock inventory research](/arkansas/flocks/) explains why these counts should not be described as the number of businesses that would use the proposed law."
  ],
  [
    "Why the flock-size bands matter",
    "The census records 3,734 farms with 1 to 49 layers, 265 with 50 to 99 and 93 with 100 to 399. Together, those bands account for 4,092 farms. The next published band covers 400 to 3,199 layers, which crosses the proposed fewer-than-700-hens limit.",
    "The draft counts hens under its own definition, while these census tables report laying hens. The two measures are not identical. The available data do not establish an exact count of farms that would legally qualify, much less an exact number that would choose to sell eggs under the new route."
  ],
  [
    "What can we learn about local communities?",
    "The [agricultural atlas](/arkansas/atlas/) brings together the published inventories for Arkansas’s 75 counties. It shows how flock sizes and farm counts vary across the state. The county records provide a local view of the agricultural economy, but they do not identify individual sellers or determine whether a particular farm meets the draft requirements.",
    "The [county inventory explorer](/arkansas/counties/) provides the underlying county records and flock-size bands. Some data may be withheld to protect confidentiality. Withheld figures should not be treated as zero. The records reflect the census year rather than a live count of flocks."
  ],
  [
    "What do local food sales tell us?",
    "In 2022, the census reported 1,436 Arkansas farms selling food directly to consumers, with about $8.54 million in sales. Another reported channel covers sales to local retailers, institutions and food hubs: 513 farms and about $43.71 million. These figures cover qualifying food products, not just eggs, and farms may appear in more than one channel.",
    "The [local food markets research](/arkansas/markets/) shows what the figures establish and how they compare with earlier census data. They help describe local food commerce but cannot establish unwashed egg demand or forecast sales under the proposed law."
  ],
  [
    "Keep statewide production in context",
    "The USDA annual estimate for 2025 was about 4.0 billion eggs in Arkansas, including hatching and table eggs. That total describes the scale of statewide production, not the volume available through small direct-sales farms. Read the [statewide egg production analysis](/arkansas/production/) to see the source and scope.",
    "The purpose of combining these records is to understand the agricultural setting, not to claim a predetermined economic effect. The [farm economics research](/economics/) explains what additional measurements would be needed. Current data cannot establish how many farmers would participate, how many eggs they would sell or what the proposal would change in a particular county."
  ]
],
 "/legislators/":[
  [
    "The policy question",
    "The preferred working draft proposes a separate own-flock, direct-household sales provision in the Arkansas Egg Marketing Act of 1969. It retains the existing retailer-purchase text rather than replacing the washing condition in that pathway. The policy question is whether this distinct route can provide a clear choice for qualifying producers and customers while retaining appropriate safeguards.",
    "The [complete working draft](/bill/full-text/) provides the exact proposed language, alternatives and unresolved drafting decisions. This is a discussion draft, not filed legislation. No bill number or sponsor has been confirmed. The document visuals are unofficial presentations of the working text."
  ],
  [
    "How the legal framework fits together",
    "The [statutory and regulatory crosswalk](/legislators/legal/) identifies the provisions that need to be read alongside the proposed amendment. The existing washing condition is part of a retailer-purchase provision, and the official state egg-marketing rule contains related requirements. The project does not establish that current law prohibits every direct sale or that a producer has a blanket exemption from other applicable laws.",
    "The preferred draft addresses truthful washing and grading labels, cleanliness, packaging, refrigeration, records, limits on covered transactions and implementation. Counsel must determine how the proposed language fits with existing grading, permit, invoice, packaging and enforcement provisions, as well as applicable federal requirements. The [legislative history](/bill/history/) documents relevant past acts and votes; a historical vote should not be read as a position on this proposal."
  ],
  [
    "Compare approaches before selecting language",
    "The [alternative policy approaches](/bill/options/) differ in scope and drafting maturity. Option B adds a direct-household route. Option A amends the existing retailer-purchase provision and could reach a broader distribution setting. Option C considers a retail extension and lacks completed legislative language. They are not cumulative amendments.",
    "Each approach has different legal, operational and safety questions. A narrow route may limit the transactions affected, but that does not establish that its safeguards are sufficient. A broader approach may require additional reconciliation of retail obligations. These matters should be evaluated on the actual language and evidence, rather than the label attached to an option."
  ],
  [
    "Examine the evidence and the costs together",
    "The [working research papers](/legislators/papers/) cover five related subjects: statutory design, scientific evidence, small-farm economics, comparative state regulation and implementation. The papers distinguish experimental results from practical outcomes, farm inventories from seller counts, and modeled economic scenarios from measured savings.",
    "The [research collection](/legislators/packet/) brings the papers together for more detailed examination. It preserves the source links and publication limitations. The scientific review does not establish comparative illness risk under the proposed route, and the economic work does not establish statewide savings or an official fiscal estimate."
  ],
  [
    "What needs independent examination before reliance?",
    "The proposed rulemaking responsibilities, conformity with federal law, inspection and permit questions, the scope of covered producers, record duration and the operative date all require review. The [independent review center](/legislators/review/) identifies prepared assignments and outstanding questions. No independent specialist is recorded as having completed a review.",
    "The project’s dated [legislative status record](/bill/status/) is not a live filing feed. It does not establish enactment or sponsor support. The research is intended to support examination of the proposal, including potential revisions or rejection of its assumptions. Current law remains in effect."
  ]
],
 "/citizens/":[
  [
    "What would change when I buy eggs?",
    "Imagine buying eggs at an Arkansas farmers’ market. You want to know where the eggs came from, whether they have been washed and how they have been handled. The preferred working draft would create a separate legal route for qualifying farmers to sell washed or unwashed eggs directly to households, under specified conditions.",
    "The draft does not authorize a general sale of unwashed eggs through grocery stores or restaurants. A farm would need to meet the proposed eligibility rules, sell eggs from its own Arkansas flock and follow the required safeguards. The [plain-language explanation of the bill](/bill/) explains the proposed change and the boundaries."
  ],
  [
    "What should I know before I choose?",
    "The carton would tell you if the eggs are unwashed and whether they are ungraded when applicable. It would also provide information such as the producer’s name and address, the quantity, packing date and required safe-handling statements. The purpose of these disclosures is to help you understand the product before buying it.",
    "The word unwashed is not a health claim. The word ungraded does not tell you that an egg is unsafe or superior. A clean-looking egg can still contain Salmonella. Our [food-safety research](/safety/) explains the importance of handling and refrigeration regardless of washing status."
  ],
  [
    "How could this matter to a local farmer?",
    "A farmer who washes eggs by hand can spend a significant part of the day preparing them for sale. One producer reports taking 30 to 60 seconds per egg. For 200 eggs, that would be 100 to 200 minutes of washing. It is an illustration, not an estimate of all farmers’ work.",
    "The proposed route would not eliminate gathering, screening, sorting, packing, cold storage or records. The [farm economics explanation](/economics/) looks at the costs and responsibilities that could change. No study in this project establishes that the proposal will make eggs cheaper or that every farm will save money."
  ],
  [
    "How can I understand the facts?",
    "The [citizen learning articles](/citizens/learn/) explain the law, egg science, handling, agricultural data, economics and how to evaluate evidence. You can read any subject directly without completing other pages first. The [qualified fact sheet](/citizens/facts/) gives concise statements with limitations.",
    "When you see a claim about another state or a study that reports a long storage period, ask what type of sale or scientific outcome the source actually examined. The [media evidence library](/citizens/media/) connects graphics and writing resources to their supporting evidence. A graphic alone should not replace the source or its limitations."
  ],
  [
    "Where can I check what is happening?",
    "The proposal has not been filed or enacted. Current Arkansas law remains in effect. No official bill number or sponsor is confirmed, and the draft still needs independent legal and food-safety review. The [legislative status record](/bill/status/) describes the dated filing research, not a live tracking service.",
    "The [civic information resources](/citizens/participation/) provide access to official legislative records and information about the process. Anyone can read the [complete working draft](/bill/full-text/) and form their own view. This site does not collect supporter registrations, survey answers or personal information through these learning pages."
  ]
],
 '/safety/science/':[
  ['What does the science actually answer?','Research on shell barriers, washing, storage and spoilage examines different outcomes. A finding about quality or the natural cuticle does not establish an illness outcome or prove a universal safety advantage. Read [the natural cuticle explanation](/safety/bloom/) and the [evidence claim register](/research/claims/) for the limits of the project’s interpretation.',
   'Household food-safety guidance is separate from experimental storage findings. The [refrigeration explanation](/safety/storage/) distinguishes those contexts; the [specialist appraisal worklist](/safety/appraisal/) records questions that still need independent review.']
 ]
};
