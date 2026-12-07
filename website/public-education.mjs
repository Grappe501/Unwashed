import assert from 'node:assert/strict';
import {createReading} from './reading-narratives.mjs';
const lessons=[
  {
    "id": "law",
    "title": "Understand the proposed law",
    "summary": "What would change, who qualifies, and which transactions are excluded.",
    "sections": [
      [
        "Current law and the draft",
        "The project’s dated legal crosswalk identifies washing requirements in the existing retailer-purchase pathway. The preferred discussion draft proposes a distinct own-flock, direct-to-household route; it is not enacted or counsel-approved.",
        "/legislators/legal/"
      ],
      [
        "Which sales would be covered?",
        "Working option B covers Arkansas producers owning fewer than 700 hens across production locations, with direct household sales at farms, farm stands, farmers markets or by direct delivery within Arkansas. It excludes resale, restaurant or institutional food-service use, interstate sales and eggs from another producer.",
        "/bill/eligibility/"
      ],
      [
        "What safeguards would remain?",
        "The draft includes intact and visibly clean shells, screening for inedibility, packaging and washing-status disclosure, refrigeration, batch records, and applicable permits, inspection and enforcement. These are proposed conditions, not a guarantee of safety.",
        "/bill/full-text/"
      ]
    ],
    "check": [
      "Would the working draft authorize a restaurant to buy unwashed eggs through the proposed household route?",
      "No. Restaurant and institutional food-service sales are expressly excluded from working option B. Other legal pathways require separate evaluation.",
      "/bill/limits/"
    ]
  },
  {
    "id": "science",
    "title": "Understand the science of shell eggs",
    "summary": "Cuticle, egg quality, spoilage and pathogens are distinct research questions.",
    "sections": [
      [
        "The natural cuticle",
        "The cuticle contributes to the shell barrier. Washing effects vary with process and egg characteristics; preservation of the cuticle does not establish a universal safety advantage.",
        "/safety/bloom/"
      ],
      [
        "Visible cleanliness is not a pathogen test",
        "Clean and intact eggs can still contain Salmonella. Physical quality, culture or molecular detection, sensory spoilage and illness outcomes are not interchangeable.",
        "/safety/science/"
      ],
      [
        "What research can establish",
        "The project’s evidence register identifies both qualified findings and unsupported claims. Selected full-text reviews are not a systematic review or an independent risk assessment.",
        "/research/claims/"
      ]
    ],
    "check": [
      "Does a clean shell prove an egg is free of Salmonella?",
      "No. Visible cleanliness is not proof of pathogen absence. Follow applicable handling and refrigeration guidance.",
      "/safety/"
    ]
  },
  {
    "id": "handling",
    "title": "Understand handling and refrigeration",
    "summary": "Separate proposed retail conditions from household food-safety guidance.",
    "sections": [
      [
        "Retail and transfer",
        "Working option B retains an ambient refrigeration ceiling of 45°F from packing through transfer to the household consumer, subject to applicable law. It does not propose a room-temperature sales exception.",
        "/bill/refrigeration/"
      ],
      [
        "At home",
        "FDA guidance cited in the existing research recommends refrigeration at 40°F or below and using eggs within three weeks for best quality. The best-quality recommendation is not an assurance of safety for that entire period.",
        "/safety/storage/"
      ],
      [
        "Labels and traceability",
        "The draft proposes washing status, producer identification, packing date, applicable safe-handling instructions and batch records. It does not require individual household purchaser identities solely under this subsection.",
        "/bill/records/"
      ]
    ],
    "check": [
      "Does a laboratory storage experiment establish a safe household storage duration?",
      "No. Experimental endpoints and conditions do not replace consumer food-safety guidance.",
      "/safety/science/faq/spoilage/"
    ]
  },
  {
    "id": "farms",
    "title": "Understand Arkansas farm data",
    "summary": "Read the agricultural census without confusing inventory with sales or eligibility.",
    "sections": [
      [
        "What is measured?",
        "The 2022 agricultural census records 4,525 Arkansas farms with layers, including 4,092 farms with 1–399 layers. These are farm inventories, not verified sellers, consumers or supporters.",
        "/arkansas/atlas/"
      ],
      [
        "What is not measured?",
        "The published 400–3,199 band crosses the proposed 700-hen threshold. The census does not identify which producers would satisfy the draft’s requirements or participate in the proposed route.",
        "/arkansas/atlas/distribution/"
      ],
      [
        "County and historical comparisons",
        "The county explorer preserves withheld inventory totals. Historical comparisons in the atlas use statewide 2017 and 2022 snapshots, not county-level trends.",
        "/arkansas/atlas/history/"
      ]
    ],
    "check": [
      "Can the 4,092 figure be described as the number of businesses that would benefit from the proposal?",
      "No. It measures farms reporting 1–399 layers. Eligibility, sales activity and effects require additional evidence.",
      "/arkansas/counties/method/"
    ]
  },
  {
    "id": "economics",
    "title": "Understand the economics",
    "summary": "Distinguish measured costs, modeled cash changes and the value of owner time.",
    "sections": [
      [
        "A model is not a measured outcome",
        "The calculator estimates incremental effects under selected assumptions. It does not establish what Arkansas producers currently spend or what they would earn under the proposal.",
        "/economics/calculator/"
      ],
      [
        "Cash and time are separate",
        "Reduced labor time may have an imputed value without increasing cash profit. Sorting, packaging, refrigeration, losses and transition costs can offset potential savings.",
        "/economics/intelligence/"
      ],
      [
        "Unresolved economic questions",
        "Actual producer costs, consumer demand, agency implementation costs and statewide fiscal effects require empirical measurement. The existing scenario tools allow adverse as well as favorable outcomes.",
        "/legislators/papers/economics/"
      ]
    ],
    "check": [
      "Is a model’s imputed owner-time value additional cash profit?",
      "No. Time valuation and cash effects are different economic measures.",
      "/economics/intelligence/scenarios/"
    ]
  },
  {
    "id": "evidence",
    "title": "Evaluate evidence and legislative status",
    "summary": "Distinguish primary sources, research interpretations and an official bill.",
    "sections": [
      [
        "Read the source and scope",
        "A regulatory classification applies only to the sales pathway examined. An exemption from licensing does not itself establish permission to sell unwashed eggs directly to households.",
        "/research/states/pathways/"
      ],
      [
        "Separate fact from interpretation",
        "Research records distinguish supported, qualified, unresolved and unsupported claims. Review original sources and limitations before repeating a claim, including unfavorable evidence.",
        "/research/claims/"
      ],
      [
        "Know the status",
        "The project’s status record is a dated title-level screening, not a live legislative feed. No official bill number or sponsor is confirmed. Independent counsel and food-safety review remain outstanding.",
        "/bill/status/"
      ]
    ],
    "check": [
      "Does a discussion draft have the force of law?",
      "No. The working proposal is not enacted; current law remains in effect. Review the official legislative record for any changes.",
      "/bill/status/"
    ]
  }
];
export function publicEducation({page,h,link,esc}){
 const root='/citizens/learn/';
 const {article:reading}=createReading({esc,link});
 assert.equal(new Set(lessons.map(x=>x.id)).size,lessons.length);
 const back=(u,t)=>'<div class="breadcrumbs">'+link(u,'← '+t)+'</div>';
 const nav=(items)=>'<div class="actions">'+items.map(([u,t])=>link(u,t,'secondary')).join('')+'</div>';
 const route=l=>root+l.id+'/';
 page(root,'Public learning center','15,000 FT / PUBLIC EDUCATION',back('/citizens/','Citizen center')+h('Understand the issue','Read the explanations in any order. Follow highlighted phrases when you want more detail.')+
 reading([
 ['The proposed law and the people it affects','The preferred discussion draft would create a direct-household route for qualifying producers to sell their own washed or unwashed eggs, subject to safeguards. It does not create a general retail exemption. [What the proposed law would do](/citizens/learn/law/) explains the current framework, the eligible transactions and the proposed requirements.'],
 ['The science and handling of eggs','A shell can look clean while carrying pathogens. Research on the cuticle, quality and spoilage cannot by itself establish safety. [The science of shell eggs](/citizens/learn/science/) introduces these distinctions, while [handling and refrigeration](/citizens/learn/handling/) explains how the proposed sales conditions differ from home-storage guidance.'],
 ['What Arkansas farm data and costs can tell us','Agricultural census records describe farm inventories, not a verified count of sellers or beneficiaries. [Arkansas farm data](/citizens/learn/farms/) explains how to read the numbers. [Farm economics](/citizens/learn/economics/) distinguishes modeled time and costs from actual measured outcomes.'],
 ['How to assess a claim','A classification or exemption must be read in its particular legal scope. Research findings and legislative proposals are not the same as enacted law. [Evaluating evidence and legislative status](/citizens/learn/evidence/) explains how to examine a claim and its source. Independent specialist review remains outstanding.']
 ],'learning-reading')+nav([['/citizens/facts/','Fact sheet'],['/research/','Research center'],['/legislators/papers/','Working papers']]));
 for(const [i,l] of lessons.entries()){
  page(route(l),l.title,'500 FT / PUBLIC LEARNING · '+(i+1)+' OF '+lessons.length,back(root,'Learning center')+h(l.title,l.summary)+
  '<div class="lesson-progress" aria-label="Module '+(i+1)+' of '+lessons.length+'">'+lessons.map((x,j)=>'<a href="'+route(x)+'" aria-label="Module '+(j+1)+': '+esc(x.title)+'"'+(j===i?' aria-current="page"':'')+'>'+String(j+1).padStart(2,'0')+'</a>').join('')+'</div>'+
  reading(l.sections.map(([t,b,u])=>[t,b+' [Read more about '+t.toLowerCase()+']('+u+').']),'learning-reading')+
  '<section class="lesson-check"><span class="kicker">CHECK YOUR UNDERSTANDING</span><h2>'+esc(l.check[0])+'</h2><details><summary>Reveal explanation</summary><p>'+esc(l.check[1])+'</p>'+link(l.check[2],'Read the evidence')+'</details><p class="muted">Self-check only. No answer is submitted or stored.</p></section>'+
  nav([...(i>0?[[route(lessons[i-1]),'Previous module']]:[]),...(i+1<lessons.length?[[route(lessons[i+1]),'Next module →']]:[]),[root,'All modules']]));
 }
 page('/citizens/participation/','Civic information and participation','5,000 FT / PUBLIC INFORMATION',back('/citizens/','Citizen center')+h('Explore civic participation','Understand the proposal, examine official records and decide independently how to participate. This research site has no signup or personal-information submission form.')+
 '<div class="learning-grid">'+[
 ['/bill/status/','Check legislative status','Dated project record; follow official sources for updates.'],['/citizens/contact/','Official legislative directory','Find public contact information and express your own views.'],['/research/','Research library','Examine the evidence and its limitations.'],['/citizens/facts/','Factual reference','Read qualified summaries and original sources.']
 ].map(([u,t,d],i)=>'<a class="learning-card" href="'+u+'"><span class="learning-number">'+String(i+1).padStart(2,'0')+'</span><div><h2>'+esc(t)+'</h2><p>'+esc(d)+'</p></div><span aria-hidden="true">→</span></a>').join('')+'</div>'+nav([['/bill/full-text/','Read the working draft'],[root,'Public learning center']]));
}
