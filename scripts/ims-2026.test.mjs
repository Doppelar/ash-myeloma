import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {runInNewContext} from "node:vm";

const data = JSON.parse(readFileSync(new URL("../public/indexes/ims-2026.json", import.meta.url), "utf8"));

test("IMS catalog has unique abstract IDs and source PDF pages", () => {
  assert.equal(new Set(data.map(row => row.id)).size, data.length);
  assert.ok(data.length > 600);
  for (const row of data) {
    assert.match(row.id, /^(?:OA|PA|LBA|NSO|NSP)-\d+$/);
    assert.ok(row.title.trim());
    assert.ok(Number.isInteger(row.page) && row.page >= 5 && row.page <= 397);
    if (row.ja) {
      for (const field of ["title", "design", "results", "limitations"]) assert.ok(row.ja[field].trim());
    }
  }
});

test("IMS filters combine search, abstract format and Japanese coverage", async () => {
  const script = readFileSync(new URL("../public/ims-2026.js", import.meta.url), "utf8");
  const nodes = new Map();
  const element = () => ({
    children: [], value: "", append(...items) { this.children.push(...items); },
    replaceChildren(...items) { this.children = items; }, addEventListener(type, fn) { this[type] = fn; },
  });
  const get = id => {
    if (!nodes.has(id)) nodes.set(id, element());
    return nodes.get(id);
  };
  await runInNewContext("(async()=>{" + script + "})()", {
    URL,
    document: { URL: "https://example.test/ims-2026.html?abstract=OA-37", getElementById: get, createElement: element, createTextNode: text => ({textContent: text}) },
    Option: function () {},
    fetch: async url => {
      assert.equal(url, "/indexes/ims-2026.json");
      return {ok: true, json: async () => data};
    },
  });
  assert.equal(get("records").children[0].id, "OA-37");
  assert.equal(get("records").children.length, 1);
  get("q").value = "";
  get("q").input();
  assert.match(get("count").textContent, /^660 \/ 660/);
  assert.equal(get("records").children.length, 30);
  get("japanese").checked = true;
  get("japanese").change();
  assert.match(get("count").textContent, new RegExp("^" + data.filter(row => row.ja).length + " / 660"));
  get("format").value = "LBA";
  get("format").change();
  get("q").value = "エテンタミグ";
  get("q").input();
  assert.equal(get("records").children[0].id, "LBA-01");
  assert.match(get("count").textContent, /^1 \/ 660/);
  get("q").value = "PERSEUS";
  get("q").input();
  const [perseus] = get("records").children;
  assert.equal(perseus.id, "LBA-07");
  const outcome = perseus.children.at(-2);
  assert.match(outcome.children[1].textContent, /84\.3%/);
  const publication = perseus.children.at(-1);
  assert.match(publication.children[0].textContent, /PERSEUS/);
  assert.equal(publication.children[1].children[0].href,
    "https://www.nejm.org/doi/full/10.1056/NEJMoa2312054");
  assert.ok(publication.children[2].children.some(node => /84\.3%/.test(node.textContent)));
  assert.ok(publication.children[2].children.some(node => /62\.1%/.test(node.textContent)));

  get("japanese").checked = false;
  get("format").value = "";
  get("q").value = "";
  get("peer-reviewed").checked = true;
  get("peer-reviewed").change();
  const linked = data.filter(row => row.publication).sort((a, b) => Number(Boolean(b.ja)) - Number(Boolean(a.ja))).map(row => row.id);
  assert.deepEqual(Array.from(get("records").children, row => row.id), linked.slice(0, 30));
  assert.match(get("count").textContent, new RegExp(`^${linked.length} / 660`));
  get("format").value = "LBA";
  get("format").change();
  assert.deepEqual(Array.from(get("records").children, row => row.id),
    linked.filter(id => id.startsWith("LBA-")));
  get("q").value = "LBA-22";
  get("q").input();
  assert.match(get("count").textContent, /^0 \/ 660/);

  get("peer-reviewed").checked = false;
  get("japanese").checked = true;
  get("q").value = "";
  get("format").value = "NS";
  get("format").change();
  assert.deepEqual(Array.from(get("records").children, row => row.id),
    data.filter(row => row.ja && /^NS[OP]-/.test(row.id)).slice(0, 30).map(row => row.id));

});
