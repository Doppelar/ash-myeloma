const formats = {
  OA: "口頭発表",
  PA: "ポスター",
  LBA: "Late-breaking",
  NSO: "看護・支持療法（口頭）",
  NSP: "看護・支持療法（ポスター）",
};

const drugs = [
  ["ダラキューロ／ダラツムマブ", /daratumumab|\bdara\b|\bD[- ]?VRd\b|\bDVTd\b/i],
  ["カービクティ／cilta-cel", /cilta[- ]cel|ciltacabtagene/i],
  ["テクベイリ／テクリスタマブ", /teclistamab|\btec[- +]/i],
  ["タービー／タルケタマブ", /talquetamab|\btal[- +]/i],
  ["サークリサ／イサツキシマブ", /isatuximab|\bisa[- ]?VRd\b/i],
  ["アベクマ／ide-cel", /ide[- ]cel|idecabtagene/i],
  ["二重特異性抗体", /bispecific|teclistamab|talquetamab|elranatamab|linvoseltamab|etentamig|cevostamab/i],
  ["CAR-T", /CAR[- ]?T|ciltacabtagene|idecabtagene/i],
  ["自家移植", /autologous.*transplant|\bASCT\b/i],
];

const stages = [
  ["初発・移植適応", /transplant[- ]eligible|\bTE[- ]?NDMM\b/i],
  ["初発・移植非適応", /transplant[- ]ineligible|\bTI[- ]?NDMM\b/i],
  ["初発・初回治療", /newly diagnosed|\bNDMM\b|front[- ]?line|first[- ]line/i],
  ["くすぶり型", /smou?ldering|\bSMM\b/i],
  ["再発・難治", /relaps|refractor|\bRRMM\b/i],
  ["維持療法", /\bmaintenance\b/i],
];

const get = id => document.getElementById(id);
const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
};
const normalize = value => value.normalize("NFKC").toLowerCase().replace(/[‐‑–—]/g, "-");
const pageSize = 30;
let rows = [];
let page = 1;

function card(row) {
  const article = element("article");
  article.id = row.id;
  article.append(element("p", `${row.id} · ${formats[row.format]} · PDF p.${row.page}`, "meta"));
  const heading = element("h2", row.ja?.title ?? row.title);
  heading.lang = row.ja ? "ja" : "en";
  article.append(heading);
  if (row.ja) {
    const details = element("details", null, "study");
    details.append(element("summary", "日本語要約を読む"));
    const list = element("dl");
    for (const [key, label] of [["design", "対象・方法"], ["results", "主な結果"], ["limitations", "限界・留意点"]]) {
      list.append(element("dt", label), element("dd", row.ja[key]));
    }
    list.append(element("dt", "原題"));
    const original = element("dd", row.title);
    original.lang = "en";
    list.append(original);
    details.append(list);
    article.append(details);
  }
  if (row.studyDetail?.length) {
    const details = element("details", null, "study");
    details.append(element("summary", "研究データの詳細を読む"));
    const list = element("dl");
    for (const [label, description] of row.studyDetail) {
      list.append(element("dt", label), element("dd", description));
    }
    details.append(list);
    article.append(details);
  }
  if (row.source) {
    const source = element("a", row.source.label);
    source.href = row.source.url;
    const paragraph = element("p", null, "study");
    paragraph.append(source);
    article.append(paragraph);
  }
  if (row.publication) {
    const {name, citation, url, summary, relation, sections, result} = row.publication;
    if (result) {
      const outcome = element("p", null, "study");
      outcome.append(element("strong", "査読論文の主な結果"), document.createTextNode("　" + result));
      article.append(outcome);
    }
    const details = element("details", null, "study");
    details.append(element("summary", `関連論文を読む（${name}）`));
    const link = element("a", citation);
    link.href = url;
    const reference = element("p");
    reference.append(link);
    details.append(reference);
    if (sections?.length) {
      const list = element("dl");
      for (const [label, description] of sections) {
        list.append(element("dt", label), element("dd", description));
      }
      details.append(list);
    } else {
      details.append(element("p", summary));
    }
    details.append(element("p", relation, "meta"));
    article.append(details);
  }
  return article;
}

function render() {
  const tokens = normalize(get("q").value).trim().split(/\s+/);
  const format = get("format").value;
  const drug = get("drug").value;
  const stage = get("stage").value;
  const japanese = get("japanese").checked;
  const peerReviewed = get("peer-reviewed").checked;
  const matches = rows.filter(row => (!format || row.format === format || (format === "NS" && row.format.startsWith("NS")))
    && (!drug || row.drugs.includes(drug))
    && (!stage || row.stages.includes(stage))
    && (!japanese || row.ja)
    && (!peerReviewed || row.publication)
    && tokens.every(token => row.search.includes(token)));
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  page = Math.min(page, pages);
  get("count").textContent = `${matches.length} / ${rows.length} 演題（日本語要約 ${matches.filter(row => row.ja).length}件）`;
  const cards = matches.slice((page - 1) * pageSize, page * pageSize).map(card);
  get("records").replaceChildren(...(cards.length ? cards : [element("p", "条件に一致する演題はありません。")]));
  get("page").textContent = `${page} / ${pages}`;
  get("prev").disabled = page === 1;
  get("next").disabled = page === pages;
}

try {
  const response = await fetch("/indexes/ims-2026.json");
  if (!response.ok) throw Error("Missing IMS catalog");
  const data = await response.json();
  rows = data.map(row => {
    const drugLabels = drugs.filter(([, pattern]) => pattern.test(row.title)).map(([label]) => label);
    const stageLabels = stages.filter(([, pattern]) => pattern.test(row.title)).map(([label]) => label);
    return {
      ...row, format: row.id.split("-")[0], drugs: drugLabels, stages: stageLabels,
      search: normalize([row.id, row.title, ...drugLabels, ...stageLabels, row.publication?.name ?? "", ...Object.values(row.ja ?? {})].join(" ")),
    };
  }).sort((a, b) => Number(Boolean(b.ja)) - Number(Boolean(a.ja)));
  for (const [id, options] of [
    ["format", [["NS", "看護・支持療法（すべて）"], ...Object.entries(formats)]],
    ["drug", drugs.map(([label]) => [label, label])],
    ["stage", stages.map(([label]) => [label, label])],
  ]) {
    for (const [value, label] of options) get(id).append(new Option(label, value));
  }
  for (const id of ["q", "format", "drug", "stage", "japanese", "peer-reviewed"]) {
    get(id).addEventListener(id === "q" ? "input" : "change", () => { page = 1; render(); });
  }
  for (const [id, step] of [["prev", -1], ["next", 1]]) {
    get(id).addEventListener("click", () => {
      page += step;
      render();
      get("count").scrollIntoView({block: "start"});
    });
  }
  const selectedAbstract = new URL(document.URL).searchParams.get("abstract");
  if (selectedAbstract && rows.some(row => row.id === selectedAbstract)) {
    get("q").value = selectedAbstract;
  }
  render();
} catch {
  get("count").textContent = "IMS演題を読み込めませんでした。";
}
