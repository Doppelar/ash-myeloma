const diseases={
  mm:"多発性骨髄腫",
  aml:"急性骨髄性白血病（AML）",
  fl:"濾胞性リンパ腫（FL）",
  dlbcl:"びまん性大細胞型B細胞リンパ腫（DLBCL）",
};
const formats={oral:"口頭",poster:"ポスター",other:"その他"};
const topics=[
  [/CAR[- ]?T|ciltacabtagene|idecabtagene|\b(?:axi|liso|tisa|ide|cilta)-cel\b/i,"CAR-T細胞療法"],
  [/bispecific|teclistamab|talquetamab|elranatamab|mosunetuzumab|glofitamab|epcoritamab|linvoseltamab|odronextamab/i,"二重特異性抗体"],
  [/transplant|\b(?:ASCT|HSCT|HCT)\b/i,"造血幹細胞移植"],
  [/measurable residual|minimal residual|\bMRD\b/i,"微小残存病変"],
  [/real.world|registry|registries|retrospective/i,"実臨床・登録データ"],
  [/infection|toxicity|adverse|safety/i,"安全性・有害事象"],
  [/survival|prognos|outcome|mortality/i,"生存・予後"],
  [/genom|sequencing|mutation|transcriptom|molecular/i,"ゲノム・分子解析"],
];
const myelomaTopics=[
  [/amyloido|\bMGUS\b|smoldering|smouldering|plasma cell leukemia|plasmacytoma/i,"前駆病変・関連疾患"],
  [/screening|diagnos|imaging|\bPET\b|\bMRI\b|biomarker|mass spectrometr/i,"診断・バイオマーカー"],
  [/daratumumab|isatuximab|\bCD38\b|bortezomib|carfilzomib|ixazomib|lenalidomide|pomalidomide|belantamab|selinexor|venetoclax|iberdomide|mezigdomide|induction|maintenance|first.line|frontline|newly diagnosed|relapsed|refractory|therapy|therapies|therapeutic|regimen|treatment/i,"薬物療法・治療戦略"],
  [/quality of life|patient.reported|disparit|access to|healthcare|health care|cost|economic|caregiver/i,"生活の質・医療アクセス"],
  [/incidence|prevalence|epidemiolog|risk factor/i,"疫学・発症リスク"],
];
const amlTopics=[
  [/bleximenib|JNJ[- ]?75276617|camelot/i,"ブレキシメニブ・cAMeLot"],
  [/menin.*resistan|resistan.*menin|next.generation menin|menin inhibitors|SETBP1.*MENIN/i,"メニン阻害薬・耐性研究"],
  [/acute promyelocytic|\bAPL\b|PML[-:]RARA/i,"急性前骨髄球性白血病"],
  [/CAR[- ]?T|bispecific|antibody.drug conjugate|gemtuzumab|checkpoint/i,"免疫療法・抗体薬"],
  [/transplant|\b(?:allo[- ]?HCT|HSCT|GVHD)\b/i,"造血幹細胞移植"],
  [/measurable residual|minimal residual|\bMRD\b/i,"微小残存病変"],
  [/real.world|registr(?:y|ies)|retrospective|claims database/i,"実臨床・登録データ"],
  [/quality of life|patient.reported|disparit|access to|cost|caregiver/i,"生活の質・医療アクセス"],
  [/infection|toxicity|adverse|safety|supportive care|transfusion/i,"安全性・支持療法"],
  [/venetoclax|azacitidine|decitabine|cytarabine|CPX-351|gilteritinib|quizartinib|midostaurin|ivosidenib|enasidenib|menin|revumenib|ziftomenib|induction|maintenance|treatment|therapy|regimen/i,"薬物療法・治療戦略"],
  [/incidence|prevalence|epidemiolog/i,"疫学・発症リスク"],
  [/genom|sequencing|mutation|transcriptom|molecular|cytogenet|\b(?:NPM1|FLT3|TP53|KMT2A|IDH[12])\b/i,"ゲノム・分子解析"],
  [/diagnos|biomarker|flow cytometr/i,"診断・バイオマーカー"],
  [/survival|prognos|outcome|mortality/i,"生存・予後"],
];
const mmFacets=[
  ["stage","病型・治療段階",[
    [/transplant[- ‑–]?(?:ineligible|non.eligible)|\bTIE[- ]?NDMM\b/i,"初発・移植非適応"],
    [/transplant[- ‑–]?eligible|\bTE[- ]?NDMM\b/i,"初発・移植適応"],
    [/newly diagnosed|\bNDMM\b|front[- ]?line|first[- ]line/i,"初発・初回治療"],
    [/smoldering|smouldering|\bSMM\b/i,"くすぶり型"],
    [/\bMGUS\b|monoclonal gammopathy of undetermined significance/i,"MGUS"],
    [/relaps|refractor|\bRRMM\b/i,"再発・難治"],
    [/\bmaintenance\b/i,"維持療法"],
  ]],
  ["drug","薬剤・製品",[
    [/daratumumab|\bdarzalex\b|\bdara\b/i,"ダラキューロ／ダラツムマブ"],
    [/isatuximab|sarclisa|\bisa[- ]?VRd\b/i,"サークリサ／イサツキシマブ"],
    [/ciltacabtagene|cilta[- ]cel|carvykti/i,"カービクティ／cilta-cel"],
    [/idecabtagene|ide[- ]cel|abecma/i,"アベクマ／ide-cel"],
    [/anitocabtagene|anito[- ]cel/i,"anito-cel"],
    [/teclistamab|tecvayli/i,"テクベイリ／テクリスタマブ"],
    [/talquetamab|talvey/i,"タービー／タルケタマブ"],
    [/elranatamab|elrexfio/i,"エルレフィオ／エルラナタマブ"],
    [/linvoseltamab/i,"リンボセルタマブ"],
    [/belantamab|blenrep/i,"ブレンレップ／ベランタマブ"],
    [/lenalidomide|revlimid/i,"レブラミド／レナリドミド"],
    [/pomalidomide|pomalyst|imnovid/i,"ポマリドミド"],
    [/carfilzomib|kyprolis/i,"カイプロリス／カルフィルゾミブ"],
    [/bortezomib|velcade/i,"ベルケイド／ボルテゾミブ"],
    [/selinexor/i,"セリネクソル"],
    [/iberdomide/i,"イベルドミド"],
    [/mezigdomide/i,"メジグドミド"],
    [/cevostamab/i,"セボスタマブ"],
  ]],
  ["study","演題名の試験相・手法",[
    [/randomi[sz]ed|randomisation|randomization/i,"ランダム化研究"],
    [/phase[ -]?(?:3|iii)\b/i,"第3相"],
    [/phase[ -]?(?:2|ii)\b/i,"第2相"],
    [/phase[ -]?(?:1[ab]?|i[ab]?)\b/i,"第1相"],
    [/real.world|registry|registries|retrospective/i,"実臨床・登録研究"],
    [/meta.analysis|systematic review/i,"系統的レビュー・メタ解析"],
    [/preclinical|in vitro|in vivo|murine|xenograft/i,"前臨床研究"],
  ]],
];
const studyTypes={
  phase3:"第3相無作為化試験",
  rct:"無作為化試験（第3相以外）",
  "rct-sub":"無作為化試験の追加解析",
  single:"単群・非無作為化の臨床試験",
  observational:"観察研究（後ろ向き・登録・調査）",
  translational:"患者検体の解析（トランスレーショナル研究）",
  preclinical:"前臨床・基礎研究",
  method:"検査法・予測モデル・AI",
  meta:"メタ解析・間接比較",
  design:"試験計画（結果なし）",
  talk:"講演・抄録本文なし",
  other:"その他（経済評価・医療体制など）",
};
const relationKinds={
  "same-cohort":"同じ患者集団",
  "different-conclusion":"同じデータで結論が異なる",
  "same-trial":"同じ試験",
  "same-program":"同じ研究・データ基盤",
  "same-question":"同じ問いを別の試験で",
};
const facetValues=new Map();
const bispecificTopic="二重特異性抗体";
const additionalMyelomaBispecifics=/etentamig|velinotamig|alnuctamab|cevostamab|NI-4101|QLS32015/i;
const bispecificTargets=[
  [/\bBCMA\b|teclistamab|elranatamab|linvoseltamab|etentamig|velinotamig|alnuctamab/i,"BCMA標的"],
  [/\bGPRC5D\b|talquetamab|QLS32015/i,"GPRC5D標的"],
  [/\bFcRH5\b|cevostamab|NI-4101/i,"FcRH5標的"],
];
const drugTherapyTopic="薬物療法・治療戦略";
const drugTherapyGroups=[
  [/daratumumab|isatuximab|sanritatug|(?:anti[-‑– ]?)CD38/i,"抗CD38抗体"],
  [/bortezomib|carfilzomib|ixazomib|proteasome inhibit/i,"プロテアソーム阻害薬"],
  [/lenalidomide|pomalidomide|iberdomide|mezigdomide|cemsidomide|\bIMiDs?\b|\bCELMoDs?\b/i,"免疫調節薬・CELMoD"],
  [/belantamab|pamlectabart|HDP-101|antibody[- ]drug conjugate|\bADCs?\b/i,"抗体薬物複合体"],
  [/newly diagnosed|treatment[- ]na[iï]ve|first[- ]line|front[- ]?line|induction|maintenance|consolidation/i,"初発・導入・維持"],
  [/relaps|refractor|salvage|later[- ]line/i,"再発・難治"],
];
const realWorldTopic="実臨床・登録データ";
const realWorldGroups=[
  [/newly diagnosed|\bNDMM\b|front[- ]?line|first[- ]line|induction|treatment[- ]na[iï]ve/i,"初発・初回治療"],
  [/relaps|refractor|\bRRMM\b|[2-9](?:nd|rd|th)?[- ]line|later[- ]line|first relapse/i,"再発・難治・後治療"],
  [/maintenance|discontinuation|sequenc|switch|treatment pattern|delivery|treatment receipt|dosing/i,"治療選択・継続"],
  [/infection|thromb|bleed|renal|kidney|neuropathy|toxicity|frailty|transfusion|palliative|cardio|quality of life|bone.modifying/i,"安全性・支持療法"],
  [/survival|progression|mortality|prognos|risk|cure|screening|missingness|diagnostic yield|biomarker/i,"予後・リスク分類"],
  [/access|insurance|race|rural|disparit|represent|healthcare|health care|economic|clinical trial|patient trust/i,"医療アクセス・研究参加"],
  [/amyloido|\bMGUS\b|smoldering|smouldering|plasmacytoma/i,"前駆病変・関連疾患"],
];
const subgroupRules={
  [realWorldTopic]:{label:"サブカテゴリーで絞り込み",all:"実臨床・登録データの全演題",rules:realWorldGroups,other:"その他の実臨床・登録研究"},
  [bispecificTopic]:{label:"標的で絞り込み",all:"すべての標的",rules:bispecificTargets,other:"その他・標的記載なし"},
  [drugTherapyTopic]:{label:"サブグループで絞り込み",all:"すべてのサブグループ",rules:drugTherapyGroups,other:"その他の薬物療法・治療戦略"},
};
const params=new URLSearchParams(location.search);
const requested=params.get("disease");
const disease=Object.hasOwn(diseases,requested)?requested:"mm";
const $=id=>document.getElementById(id);
const make=(tag,value,cls)=>{
  const item=document.createElement(tag);
  if(value)item.textContent=value;
  if(cls)item.className=cls;
  return item;
};
let records=[];
let selectedTopic="";
const subgroupFilter=make("select");
const subgroupLabel=make("label");
const subgroupLabelText=make("span");
subgroupLabel.append(subgroupLabelText,subgroupFilter);
subgroupLabel.hidden=true;
const topicButtons=new Map();
let japaneseAbstracts={};
const hasDetailedJapanese=entry=>Boolean(entry?.abstract?.length||entry?.structuredSummary||entry?.details?.results||entry?.reviewedAbstract);
const japaneseOnly=make("input");
japaneseOnly.type="checkbox";
if(disease==="mm"){
  $("mm-key-studies").hidden=false;
  const label=make("label");
  label.append(japaneseOnly," 詳しい日本語あり");
  document.querySelector(".filters").append(label);
}
japaneseOnly.addEventListener("change",()=>{page=1;render();});
let page=1;
const pageSize=30;
$("q").value=params.get("q")??"";
$("heading").textContent=diseases[disease]+" 演題索引";
document.title="ASH 2026 "+diseases[disease]+" 演題索引";
for(const [key,label] of Object.entries(diseases)){
  const link=make("a",label);
  link.href="/abstracts.html?disease="+key;
  if(key===disease)link.setAttribute("aria-current","page");
  $("tabs").append(link);
}
function topicFor(title){
  const categories=disease==="mm"
    ?[...topics.slice(0,2),[additionalMyelomaBispecifics,bispecificTopic],...topics.slice(2),...myelomaTopics]
    :disease==="aml"?amlTopics:topics;
  return categories.find(([pattern])=>pattern.test(title))?.[1]??"その他の研究";
}
function showFacets(){
  for(const [key,label,rules] of mmFacets){
    const select=make("select");
    select.append(new Option("すべて",""));
    for(const [pattern,value] of rules){
      const count=records.filter(row=>pattern.test(row.title)).length;
      if(count)select.append(new Option(value+"（"+count+"件）",value));
    }
    select.addEventListener("change",()=>{facetValues.set(key,select.value);page=1;render();});
    const field=make("label",label,"facet");
    field.append(select);
    $("facets").append(field);
  }
  $("facets").hidden=false;
}
function showSubgroups(counts){
  const config=Object.hasOwn(subgroupRules,selectedTopic)?subgroupRules[selectedTopic]:null;
  subgroupLabel.hidden=!config;
  subgroupFilter.replaceChildren();
  if(!config)return;
  subgroupLabelText.textContent=config.label+" ";
  subgroupFilter.append(new Option(config.all,""));
  for(const group of [...config.rules.map(([,label])=>label),config.other]){
    const count=counts.get(group);
    if(count)subgroupFilter.append(new Option(group+"（"+count+"件）",group));
  }
}
function showTopics(){
  const subgroupCounts=new Map();
  for(const row of records){
    if(!row.subgroups.length)continue;
    if(!subgroupCounts.has(row.topic))subgroupCounts.set(row.topic,new Map());
    const counts=subgroupCounts.get(row.topic);
    for(const group of row.subgroups)counts.set(group,(counts.get(group)??0)+1);
  }
  $("topic-panel").append(subgroupLabel);
  subgroupFilter.addEventListener("change",()=>{page=1;render();});
  const counts=new Map();
  for(const row of records)counts.set(row.topic,(counts.get(row.topic)??0)+1);
  const options=[["",records.length],...[...counts].sort((a,b)=>b[1]-a[1])];
  for(const [topic,count] of options){
    const button=make("button",(topic||"すべて")+"（"+count+"件）");
    button.type="button";
    button.setAttribute("aria-pressed",String(!topic));
    button.addEventListener("click",()=>{
      topicButtons.get(selectedTopic).setAttribute("aria-pressed","false");
      selectedTopic=topic;
      showSubgroups(subgroupCounts.get(topic)??new Map());
      button.setAttribute("aria-pressed","true");
      page=1;
      render();
    });
    topicButtons.set(topic,button);
    $("topics").append(button);
  }
  $("topic-panel").hidden=false;
}
function render(){
  const tokens=$("q").value.normalize("NFKC").toLowerCase().trim().split(/\s+/);
  const matches=records.filter(row=>{
    if(selectedTopic&&row.topic!==selectedTopic)return false;
    if(subgroupFilter.value&&!row.subgroups.includes(subgroupFilter.value))return false;
    for(const [key,value] of facetValues){
      if(value&&!row.facets[key]?.includes(value))return false;
    }
    const japanese=japaneseAbstracts[row.pid];
    if(japaneseOnly.checked&&!hasDetailedJapanese(japanese))return false;
    const design=$("design").value;
    if(design&&(japanese?.studyType??"none")!==design)return false;
    const searchable=[row.title,row.pid,row.topic,...row.subgroups,japanese?.title,japanese?.summary].join(" ").normalize("NFKC").toLowerCase();
    const scope=$("match").value;
    const scopeMatches=scope==="all"||(scope==="new"&&row.added===true)||(scope==="japanese"&&Boolean(japanese?.summary))||(scope==="full"&&Boolean(japanese?.abstract?.length))||(scope==="title"&&row.titleMatch)||(scope==="related"&&Boolean(japanese?.related))||(scope==="publication"&&Boolean(japanese?.publication));
    return scopeMatches&&($("format").value==="all"||row.format===$("format").value)&&tokens.every(token=>searchable.includes(token));
  });
  const pages=Math.max(1,Math.ceil(matches.length/pageSize));
  page=Math.min(page,pages);
  $("count").textContent=selectedTopic?[selectedTopic,subgroupFilter.value].filter(Boolean).join(" · ")+" · "+matches.length+"件":matches.length+" / "+records.length+" 演題";
  $("records").replaceChildren();
  for(const row of matches.slice((page-1)*pageSize,page*pageSize)){
    const card=make("article",null,"record");
    const japanese=japaneseAbstracts[row.pid];
    const title=make("h2");
    title.lang=japanese?"ja":"en";
    const link=make("a",japanese?.title??row.title);
    link.href="https://onlineprogram.hematology.org/paper-details.aspx?pid="+row.pid;
    title.append(link);
    const meta=[formats[row.format],row.day?"12月"+row.day+"日（現地）":null,row.titleMatch?"演題名で一致":"公式検索で一致",row.added?"今回追加":null].filter(Boolean).join(" · ");
    card.append(make("div",[row.topic,...row.subgroups].join(" · "),"topic"));
    if(Object.hasOwn(studyTypes,japanese?.studyType??"")){
      const chip=make("span",studyTypes[japanese.studyType],"design design-"+japanese.studyType);
      chip.title="研究デザイン（抄録に基づく分類）";
      card.append(chip);
    }
    card.append(title,make("div",meta,"meta"));
    if(japanese){
      const source=make("a","ASH公式抄録");
      source.href=link.href;
      card.append(make("p",japanese.summary));
      if(japanese.programOnly){
        source.textContent="ASH公式プログラム";
        card.append(make("p","公式プログラムの演題名に基づく案内。抄録本文の掲載は確認できませんでした。","meta"));
      }
      card.append(source);
      if(japanese.abstract?.length){
        const full=make("details");
        full.append(make("summary","抄録の日本語全文"),...japanese.abstract.map(paragraph=>make("p",paragraph)));
        card.append(full);
      }
      if(japanese.structuredSummary){
        const structured=make("details");
        structured.append(make("summary","抄録の日本語要約（背景・方法・結果・結論）"));
        const fields=make("dl");
        for(const [key,label] of Object.entries({background:"背景",design:"方法",results:"結果",conclusion:"結論と留意点"})){
          if(japanese.structuredSummary[key])fields.append(make("dt",label),make("dd",japanese.structuredSummary[key]));
        }
        structured.append(fields);
        card.append(structured);
      }
      const detail=make("details");
      detail.append(make("summary","研究の詳細"));
      if(japanese.details){
        const fields=make("dl");
        for(const [key,label] of Object.entries({participants:"対象",design:"方法",results:"結果",limitations:"限界"})){
          if(japanese.details[key])fields.append(make("dt",label),make("dd",japanese.details[key]));
        }
        detail.append(fields);
      }
      if(japanese.details)card.append(detail);
      if(japanese.related?.pids?.length){
        const related=make("div",null,"related");
        related.append(make("p","関連演題："+(relationKinds[japanese.related.kind]??"関連"),"related-kind"),make("p",japanese.related.note,"meta"));
        const list=make("ul");
        for(const pid of japanese.related.pids){
          const item=make("li");
          const target=make("a",japaneseAbstracts[pid]?.title??records.find(other=>String(other.pid)===String(pid))?.title??"演題 "+pid);
          target.href="/abstracts.html?disease="+disease+"&q="+pid;
          item.append(target);
          list.append(item);
        }
        related.append(list);
        card.append(related);
      }
      if(japanese.publication?.url){
        const {name,citation,url,result,relation}=japanese.publication;
        const paper=make("details",null,"publication");
        paper.append(make("summary","関連論文を読む（"+name+"）"));
        if(result)paper.append(make("p","論文の主な結果："+result));
        const reference=make("p");
        const link=make("a",citation);
        link.href=url;
        link.rel="noopener";
        link.target="_blank";
        reference.append(link);
        paper.append(reference,make("p",relation,"meta"));
        card.append(paper);
      }
    }
    $("records").append(card);
  }
  if(!matches.length)$("records").append(make("p","条件に一致する演題はありません。"));
  $("page").textContent=page+" / "+pages+" ページ";
  $("prev").disabled=page===1;
  $("next").disabled=page===pages;
}
function showDesigns(){
  const counts=new Map();
  for(const row of records){
    const key=japaneseAbstracts[row.pid]?.studyType;
    if(Object.hasOwn(studyTypes,key??""))counts.set(key,(counts.get(key)??0)+1);
  }
  const select=$("design");
  for(const [key,label] of Object.entries(studyTypes)){
    if(!counts.get(key))continue;
    const option=make("option",label+"（"+counts.get(key)+"件）");
    option.value=key;
    select.append(option);
  }
  const rest=records.length-[...counts.values()].reduce((a,b)=>a+b,0);
  if(rest){
    const option=make("option","未分類・日本語要約なし（"+rest+"件）");
    option.value="none";
    select.append(option);
  }
  const requestedDesign=params.get("design");
  if(requestedDesign&&(Object.hasOwn(studyTypes,requestedDesign)||requestedDesign==="none"))select.value=requestedDesign;
}
for(const id of ["q","match","format","design"]){
  $(id).addEventListener(id==="q"?"input":"change",()=>{page=1;render();});
}
for(const [id,delta] of [["prev",-1],["next",1]])$(id).addEventListener("click",()=>{
  page+=delta;render();$("count").scrollIntoView({block:"start"});
});
try{
  const response=await fetch("/indexes/"+disease+"-2026.json");
  if(!response.ok)throw Error("Missing catalog");
  const catalog=await response.json();
  try{
    const summaries=await fetch("/indexes/"+disease+"-2026-ja.json");
    if(summaries.ok)japaneseAbstracts=await summaries.json();
  }catch{}
  if(disease!=="mm"&&Object.keys(japaneseAbstracts).length){
    $("translation-hint").textContent="日本語要約を追加した演題は日本語で表示します。各演題からASH公式抄録を開けます。";
  }
  records=catalog.records.map(row=>{
    const topic=topicFor(row.title);
    const config=disease==="mm"&&Object.hasOwn(subgroupRules,topic)?subgroupRules[topic]:null;
    const subgroups=config?config.rules.filter(([pattern])=>pattern.test(row.title)).map(([,label])=>label):[];
    if(config&&!subgroups.length)subgroups.push(config.other);
    const facets=disease==="mm"?Object.fromEntries(mmFacets.map(([key,,rules])=>[
      key,rules.filter(([pattern])=>pattern.test(row.title)).map(([,label])=>label),
    ])):{};
    return {...row,topic,subgroups,facets};
  });
  showDesigns();
  if(disease==="mm"||disease==="aml")showTopics();
  if(disease==="aml")$("bleximenib-trials").hidden=false;
  if(disease==="mm"){
    showFacets();
    const detailsCount=records.filter(row=>hasDetailedJapanese(japaneseAbstracts[row.pid])).length;
    const fullCount=records.filter(row=>japaneseAbstracts[row.pid]?.abstract?.length).length;
    const summaryCount=records.filter(row=>japaneseAbstracts[row.pid]?.summary).length;
    $("translation-hint").textContent="日本語要約 "+summaryCount+"件 · 詳しい日本語 "+detailsCount+"件（うち全文訳 "+fullCount+"件）。病型・薬剤・試験相は演題名の記載に基づき、組み合わせて絞り込めます。上の「研究デザイン」は日本語要約を付けた演題について抄録の内容から分類したものです。";
    const full=make("option","抄録の全文訳あり");full.value="full";$("match").append(full);
  }
  $("scope").textContent="ASH公式検索の収録件数 "+records.length+"件（今回追加 "+records.filter(row=>row.added).length+"件、"+catalog.asOf+"取得）。検索語 "+catalog.queries.join(" / ");
  render();
}catch{
  $("count").textContent="索引を読み込めませんでした。";
  $("prev").disabled=$("next").disabled=true;
}
