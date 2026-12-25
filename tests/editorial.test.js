const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  checkDraft,
  writingDirections,
  directions,
  validateOutput,
} = require("../web/editorial.js");
const asset = { id: "s", text: "12 本书", reviewed: true, rights: "allowed" };
const w = {
  id: "w",
  ids: ["s"],
  title: "阅读",
  body: "12 本书",
  angle: "手记",
  kind: "short",
};
test("有效素材、权限和缺失引用", () => {
  assert.equal(checkDraft(w, [asset]).valid, true);
  assert.equal(checkDraft(w, []).valid, false);
  assert.equal(checkDraft(w, [{ ...asset, rights: "denied" }]).valid, false);
  assert.equal(checkDraft({ ...w, body: "" }, [asset]).valid, false);
});
test("未核实、数字和篇幅警告", () => {
  assert.equal(
    checkDraft({ ...w, body: "112" + "书".repeat(120) }, [
      { ...asset, status: "unverified" },
    ]).warnings.length,
    3,
  );
});
test("结构去重和冲突", () => {
  assert.equal(
    writingDirections(directions, ["dir-001", "dir-001"], "short").length,
    1,
  );
  assert.throws(() =>
    writingDirections(directions, ["dir-001", "dir-002"], "long"),
  );
});
test("拦截不存在的来源和事实编号", () => {
  const result = validateOutput(
    { claim_evidence: [{ source_ids: ["x"], fact_ids: ["y"] }] },
    { sources: [], facts: [], materials: [] },
  );
  assert.equal(result.errors.length, 2);
});
