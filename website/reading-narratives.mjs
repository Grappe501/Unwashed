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
export const billStory=[
 ['Why a separate direct-sales pathway?',
 'The legal issue is not simply whether eggs are washed. The current statutory language discussed in the project’s [legal crosswalk](/legislators/legal/) describes an exemption involving a retailer purchasing eggs directly from a qualifying producer, including a washed-and-clean condition. The preferred working draft would retain that existing text and add a distinct provision for the producer selling directly to a household.',
 'The practical distinction matters. The producer would be selling eggs from their own flock, not buying eggs for resale. A household would be purchasing for its own consumption, rather than for a restaurant or shop. The draft’s [eligibility, definitions and sales limits](/bill/topics/access/) explain which transactions would be covered and which would remain outside the new route.'],
 ['How would a household make an informed choice?',
 'A carton sold through the proposed route would need to identify unwashed eggs before purchase and indicate ungraded eggs when applicable. Producer identification, quantity, packing date and applicable safe-handling statements would also be required. These [packaging and disclosure rules](/bill/packaging/) are intended to make the terms of the sale clear, not to imply a particular grade or health benefit.',
 'The draft would also require [clean, intact shells and defect screening](/bill/safety/), [refrigeration at 45°F or below from packing through transfer](/bill/refrigeration/) subject to applicable law, and [batch-level records](/bill/records/). FDA household guidance remains distinct: refrigerate eggs at 40°F or below. The project’s [food-safety research](/safety/) explains why these safeguards remain important regardless of washing status.'],
 ['How could this affect small farms?',
 'For a qualifying producer, a compliant unwashed pathway could change the steps needed to prepare eggs for direct household sales. It would not remove the work of gathering, screening, sorting, packaging, keeping eggs cold or maintaining required records. The [labor and cost model](/economics/hand-washing/) illustrates how washing time can accumulate, while the [broader economic analysis](/economics/calculator/) distinguishes hypothetical changes in cash costs from the value of owner time.',
 'The [grading provisions](/bill/grading/) address possible conflicts between existing grade and descriptive terminology requirements and the proposed truthful unwashed or ungraded labels. They retain prohibitions on misleading labels and inedible eggs. A change in permitted sales practices is not a guarantee that a producer will earn more or that consumers will pay less.'],
 ['What would happen before any change took effect?',
 'The proposal directs the Arkansas Board of Animal Health to adopt conforming rules, with coordination on guidance and implementation. It retains lawful enforcement, disease-control and stop-sale authority. The [implementation and effective-date provisions](/bill/topics/implementation/) explain why a statutory change, rules and practical instructions need to fit together. January 1, 2028 is a provisional operative date in the working draft, not a confirmed start date.',
 'There are [three separate policy approaches](/bill/options/). Option B is the most developed working draft; Option A is a shorter alternative affecting the existing pathway; Option C is a possible retail extension, not filing-ready text. The [complete discussion draft](/bill/full-text/) preserves all three and the unresolved decisions. None has been filed or enacted, and independent legal and safety review remains outstanding.']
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
 '/research/':[
  ['How to read the evidence','The research library brings together statutory analysis, agricultural data and scientific evidence relevant to the proposal. A state regulatory classification applies only to the pathway examined. [The state comparison](/research/states/map/) does not establish that every classified state permits direct sales of unwashed eggs.',
   'Scientific studies also answer different questions. Shell quality, spoilage and pathogen outcomes are not interchangeable. Explore [the claim assessments](/research/claims/) to see supported, qualified or unresolved conclusions, or read the [working research papers](/legislators/papers/). Independent review remains outstanding.']
 ],
 '/safety/':[
  ['What should a household understand about an egg?','The shell and its [natural cuticle](/safety/bloom/) form part of the egg’s physical barrier, but visible cleanliness is not proof of pathogen absence. Washing effects vary with the process and the egg. This is why the project separates shell quality, spoilage and microbial risk in its [scientific evidence center](/safety/science/).',
   'The working draft would retain refrigeration, inspection and labeling requirements. [Retail and household refrigeration](/safety/storage/) are different contexts: the proposed sales route uses a 45°F ambient ceiling from packing through transfer, and FDA home guidance recommends 40°F or below. Read about [safe handling](/safety/handling/) and the [proposed safeguards](/bill/topics/standards/) before drawing conclusions about either washed or unwashed eggs.']
 ],
 '/economics/':[
  ['What does it take to prepare a carton?','A small farm may collect, inspect, sort, wash, package, chill and distribute eggs. One producer reports needing 30–60 seconds for each hand-washed egg. At 200 eggs, that is 100–200 minutes of washing alone. The [hand-washing labor model](/economics/hand-washing/) lets you change these assumptions.',
   'Possible reductions in washing labor are not the same as measured cash savings. Refrigeration, sorting, labels, rejected eggs and recordkeeping can still create costs. The [farm economics calculator](/economics/calculator/) separates modeled owner time and incremental expenses. [Consumer demand](/economics/demand/) and statewide effects have not been established.']
 ],
 '/arkansas/':[
  ['What the agricultural census tells us','Arkansas has a substantial small-flock farm inventory: the 2022 census counted 4,092 farms reporting 1–399 laying hens. Those farms are not necessarily commercial egg sellers, and the next size band crosses the draft’s threshold. Read the [small-flock data](/arkansas/flocks/) before interpreting it as a beneficiary count.',
   'The [local markets research](/arkansas/markets/) measures qualifying direct food sales across food products, not eggs alone. [Statewide egg production](/arkansas/production/) includes hatching and table eggs. Each statistic answers a different question about the agricultural economy.']
 ],
 '/legislators/':[
  ['What the proposal would change','The preferred draft adds a direct-household pathway to the Arkansas Egg Marketing Act while preserving the existing retailer-purchase text. The [statutory crosswalk](/legislators/legal/) identifies provisions requiring reconciliation. The [alternative approaches](/bill/options/) differ in the sales channels affected and their drafting maturity.',
   'The [working papers](/legislators/papers/) develop the legal, scientific, economic, national and implementation research. Read the [full draft](/bill/full-text/) alongside the [research review worklist](/legislators/review/) and publication limitations. The project is a discussion-draft resource, not independent legal or food-safety approval.']
 ],
 '/citizens/':[
  ['What would this mean for my household?','If the preferred draft became law, qualifying producers could sell their own clean, labeled washed or unwashed eggs directly to household consumers in Arkansas, subject to proposed safeguards. [Who qualifies and where sales could occur](/bill/topics/access/) explains the boundaries. The proposal does not authorize a general retail or restaurant pathway.',
   'The [carton disclosures](/bill/packaging/) are intended to give the buyer information before purchase. Clean eggs can still carry Salmonella, and [safe handling and refrigeration](/safety/handling/) remain important. Read the [plain-language bill explanation](/bill/) or explore [the science and economics learning articles](/citizens/learn/) in any order.']
 ],
 '/safety/science/':[
  ['What does the science actually answer?','Research on shell barriers, washing, storage and spoilage examines different outcomes. A finding about quality or the natural cuticle does not establish an illness outcome or prove a universal safety advantage. Read [the natural cuticle explanation](/safety/bloom/) and the [evidence claim register](/research/claims/) for the limits of the project’s interpretation.',
   'Household food-safety guidance is separate from experimental storage findings. The [refrigeration explanation](/safety/storage/) distinguishes those contexts; the [specialist appraisal worklist](/safety/appraisal/) records questions that still need independent review.']
 ]
};
