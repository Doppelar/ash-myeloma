import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";

for(const disease of ["mm","aml","fl","dlbcl"]){
  test(disease+" index has unique official paper references",()=>{
    const file=new URL("../public/indexes/"+disease+"-2026.json",import.meta.url);
    const index=JSON.parse(readFileSync(file,"utf8"));
    assert.equal(index.year,2026);
    assert.ok(index.queries.length);
    assert.ok(index.records.length>0);
    const ids=new Set();
    for(const row of index.records){
      assert.ok(Number.isSafeInteger(row.pid)&&row.pid>0);
      assert.ok(!ids.has(row.pid));
      assert.ok(row.title.trim());
      assert.ok(["oral","poster","other"].includes(row.format));
      assert.equal(typeof row.titleMatch,"boolean");
      ids.add(row.pid);
    }
    assert.ok(index.records.some(row=>row.titleMatch));
  });
}

test("keyword filters and pagination stay on the requested disease page", async ()=>{
  const {runInNewContext}=await import("node:vm");
  const script=readFileSync(new URL("../public/abstract-index.js",import.meta.url),"utf8");
  const data=JSON.parse(readFileSync(new URL("../public/indexes/fl-2026.json",import.meta.url),"utf8"));
  const nodes=new Map();
  const element=()=>({children:[],value:"",append(...items){this.children.push(...items);},replaceChildren(){this.children=[];},setAttribute(){},addEventListener(type,fn){this[type]=fn;},scrollIntoView(){}});
  function get(id){
    if(!nodes.has(id))nodes.set(id,element());
    return nodes.get(id);
  }
  get("match").value=get("format").value="all";
  await runInNewContext("(async()=>{"+script+"})()",{
    URLSearchParams,
    location:{search:"?disease=fl"},
    document:{getElementById:get,createElement:element,querySelector:get},
    fetch:async url=>{
      if(url==="/indexes/fl-2026-ja.json"){
        const summaries=JSON.parse(readFileSync(new URL("../public/indexes/fl-2026-ja.json",import.meta.url),"utf8"));
        return {ok:true,json:async()=>summaries};
      }
      assert.equal(url,"/indexes/fl-2026.json");
      return {ok:true,json:async()=>data};
    },
  });
  assert.equal(get("tabs").children.length,4);
  assert.equal(get("records").children.length,Math.min(30,data.records.length));
  if(data.records.length>30){
    get("next").click();
    assert.match(get("page").textContent,/^2 /);
  }
  get("match").value="new";
  get("match").change();
  assert.match(get("count").textContent,new RegExp("^"+data.records.filter(row=>row.added).length+" /"));
  get("match").value="title";
  get("match").change();
  assert.match(get("count").textContent,new RegExp("^"+data.records.filter(row=>row.titleMatch).length+" /"));
  get("q").value=String(data.records.find(row=>row.titleMatch).pid);
  get("q").input();
  assert.match(get("count").textContent,/^1 /);
});

for(const disease of ["aml","fl","dlbcl"]){
  test(disease+" Japanese notes point to indexed abstracts",()=>{
    const index=JSON.parse(readFileSync(new URL("../public/indexes/"+disease+"-2026.json",import.meta.url),"utf8"));
    const notes=JSON.parse(readFileSync(new URL("../public/indexes/"+disease+"-2026-ja.json",import.meta.url),"utf8"));
    const ids=new Set(index.records.map(row=>row.pid));
    assert.ok(Object.keys(notes).length);
    for(const [id,note] of Object.entries(notes)){
      assert.ok(ids.has(Number(id)));
      assert.ok(note.title.trim());
      assert.ok(note.summary.trim());
    }
  });
}

test("MM combines treatment stage, drug, and design and AML shows research categories",async()=>{
  const {runInNewContext}=await import("node:vm");
  const script=readFileSync(new URL("../public/abstract-index.js",import.meta.url),"utf8");
  async function launch(disease,rows,query=""){
    const nodes=new Map();
    const element=()=>({children:[],value:"",append(...items){this.children.push(...items);},replaceChildren(){this.children=[];},setAttribute(){},addEventListener(type,fn){this[type]=fn;}});
    const get=id=>{
      if(!nodes.has(id))nodes.set(id,element());
      return nodes.get(id);
    };
    get("match").value=get("format").value="all";
    await runInNewContext("(async()=>{"+script+"})()",{
      URLSearchParams,location:{search:"?disease="+disease+query},
      Option:function(text,value){Object.assign(this,{text,value});},
      document:{getElementById:get,createElement:element,querySelector:get},
      fetch:async url=>({ok:true,json:async()=>url.endsWith("-ja.json")?{}:{
        records:rows.map((title,index)=>({title,pid:index+1,format:"poster"})),
        queries:[],asOf:"2026-12-13",
      }}),
    });
    return get;
  }
  const mm=await launch("mm",[
    "Phase 3 isatuximab in transplant-ineligible newly diagnosed multiple myeloma",
    "Phase 3 isatuximab in transplant-eligible newly diagnosed multiple myeloma",
    "Phase 3 daratumumab in transplant-ineligible newly diagnosed multiple myeloma",
    "Phase 2 isatuximab in transplant-ineligible newly diagnosed multiple myeloma",
  ]);
  for(const [index,value] of ["初発・移植非適応","サークリサ／イサツキシマブ","第3相"].entries()){
    const [select]=mm("facets").children[index].children;
    assert.ok(select.children.some(option=>option.value===value));
    select.value=value;
    select.change();
  }
  assert.match(mm("count").textContent,/^1 \/ 4/);
  const aml=await launch("aml",["Venetoclax treatment in AML","Measurable residual disease in AML"]);
  const button=aml("topics").children.find(item=>item.textContent.startsWith("微小残存病変"));
  assert.ok(button);
  button.click();
  assert.equal(aml("records").children.length,1);
  const linked=await launch("mm",["First study","Second study"],"&q=2");
  assert.equal(linked("q").value,"2");
  assert.match(linked("count").textContent,/^1 \/ 2/);
});

test("key MM studies link to unique indexed Japanese summaries",()=>{
  const page=readFileSync(new URL("../public/mm-key-studies.html",import.meta.url),"utf8");
  const index=JSON.parse(readFileSync(new URL("../public/indexes/mm-2026.json",import.meta.url),"utf8"));
  const notes=JSON.parse(readFileSync(new URL("../public/indexes/mm-2026-ja.json",import.meta.url),"utf8"));
  const indexed=new Set(index.records.map(row=>row.pid));
  const ids=[...page.matchAll(/href="\/abstracts\.html\?disease=mm&q=(\d+)"/g)].map(match=>Number(match[1]));
  assert.ok(ids.length>0);
  assert.equal(new Set(ids).size,ids.length);
  for(const id of ids){
    assert.ok(indexed.has(id)&&notes[id]?.summary);
    assert.ok(page.includes("paper-details.aspx?pid="+id+'"'));
  }
});
