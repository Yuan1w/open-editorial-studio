const directions = [
  {
    id: "dir-001",
    name: "一句事实开头",
    group: "结构",
    summary: "第一句就给一个可核实的具体事实，把读者放进真实处境，再展开。",
    needs: [
      "一条可定位的事实（数字、时间、物品、原话）",
      "第一张能呼应这个事实的画面",
    ],
    mechanism:
      "具体事实自带画面感，读者自己补全处境；比形容词堆叠更快建立信任。",
    caution: "事实必须来自输入对象的 facts/sources，不得用概括性描述冒充事实。",
  },
  {
    id: "dir-002",
    name: "先画面后处境",
    group: "结构",
    summary:
      "第一页只放一个画面与一句说明，把处境放在第二页之后，避免开头即结论。",
    needs: ["一张能独立成立的场景或人物图", "可分段推进的多张素材"],
    mechanism:
      "让读者先看见、再理解，情绪落点由素材顺序自然生长，不靠旁白催促。",
    caution: "不要把第一页写成摘要或口号；第一页的信息量要留到后面回收。",
  },
  {
    id: "dir-003",
    name: "具体名词作主语",
    group: "标题",
    summary:
      '标题主语用具体的人或物（床垫、试卷、药盒），不用"他们""孩子""这份爱"。',
    needs: ["至少一个可指认的主体或物品", "该主体在素材中有明确出现"],
    mechanism:
      "具体名词自带差异度，读者能复述；抽象主语让所有公益稿看起来一样。",
    caution:
      '主体必须真实存在于已选素材，不得为了标题造一个不存在的"典型人物"。',
  },
  {
    id: "dir-004",
    name: "克制的第二人称",
    group: "文风",
    summary:
      '叙述保持机构口吻的温暖与克制，描述处境时用"你"拉近，下结论时退回陈述句。',
    needs: ["机构语气基调（organization.voice）", "可被承认的真实需要"],
    mechanism:
      "第二人称只用于描述需要，不用于索取；索取交给一个明确的行动完成。",
    caution: '不得出现"你必须""难道""看看他们"这类施压或质问句式。',
  },
  {
    id: "dir-005",
    name: "数字与单位落地",
    group: "文风",
    summary: "每个关键数字都带单位、时间与用途，让金额、距离、次数可被核对。",
    needs: ["素材中有可核实的数字", "该数字能指回 facts[].id"],
    mechanism:
      '数字落到具体用途上才有意义；单独一个金额不如"3450 元＝一学期学费与路费"。',
    caution: "不得四舍五入、不得把区间写成确定值、不得把预算写成已花费。",
  },
  {
    id: "dir-006",
    name: "把行动写成可完成的一步",
    group: "转化",
    summary:
      "结尾只给一个具体、可当场完成的动作，并说明这一步与需要之间的对应关系。",
    needs: ["一个明确的受助需要", "一个可执行的动作（金额、渠道、时间）"],
    mechanism:
      "行动与需要一一对应，读者能算清自己这一步改变了什么；多选项反而降低完成率。",
    caution:
      "不得承诺资助结果、不得使用限时压力话术、不得代替机构发布未确认的渠道。",
  },
];
function writingDirections(directions, ids, length) {
  const selected = [...new Set(ids)].map((id) =>
    directions.find((d) => d.id === id),
  );
  if (selected.some((d) => !d || !supportsLength(d, length))) {
    throw new Error("创作方向与篇幅不匹配，请重新选择本篇的写法。");
  }
  const accepted = selected;
  if (accepted.filter((d) => d.group === "结构").length > 1) {
    throw new Error("创作方向与篇幅不匹配，每篇只能选择一个正文结构。");
  }
  return accepted;
}

const bodyLimit = { short: 120, long: 1200 };

function validateOutput(output, input) {
  const errors = [],
    warnings = [];
  const out = output;
  if (out && typeof out === "object") {
    if (out.request_id !== input.request_id) {
      errors.push(
        `request_id 不匹配：输出 ${String(out.request_id)}，输入 ${input.request_id}`,
      );
    }

    const sourceIds = new Set(input.sources.map((s) => s.id));
    const factIds = new Set(input.facts.map((f) => f.id));
    const materialById = new Map(input.materials.map((m) => [m.id, m]));

    for (const [i, ce] of (out.claim_evidence ?? []).entries()) {
      for (const fid of ce.fact_ids ?? []) {
        if (!factIds.has(fid))
          errors.push(`claim_evidence[${i}] 引用不存在的 fact_id：${fid}`);
      }
      for (const sid of ce.source_ids ?? []) {
        if (!sourceIds.has(sid))
          errors.push(`claim_evidence[${i}] 引用不存在的 source_id：${sid}`);
      }
      for (const fid of ce.fact_ids ?? []) {
        const fact = input.facts.find((f) => f.id === fid);
        if (fact && fact.status === "unverified") {
          warnings.push(
            `claim_evidence[${i}] 引用未核实事实 ${fid}（${fact.text.slice(0, 30)}…），不能作为已确认依据`,
          );
        }
      }
    }

    for (const [i, page] of (out.pages ?? []).entries()) {
      for (const mid of page.material_ids ?? []) {
        const m = materialById.get(mid);
        if (!m) {
          errors.push(`pages[${i}] 引用不存在的 material_id：${mid}`);
        } else if (m.rights === "denied") {
          errors.push(`pages[${i}] 使用了已标记 denied 的素材 ${mid}`);
        } else if (!m.reviewed) {
          warnings.push(
            `pages[${i}] 选用素材 ${mid} 未经读取/描述核验（reviewed=false）`,
          );
        }
      }
      for (const fid of page.fact_ids ?? []) {
        if (!factIds.has(fid))
          errors.push(`pages[${i}] 引用不存在的 fact_id：${fid}`);
      }
    }

    if (out.status === "draft_ready") {
      if (!out.title || !String(out.title).trim())
        errors.push("draft_ready 但 title 为空");
      if (!out.body || !String(out.body).trim())
        errors.push("draft_ready 但 body 为空");
      if (!Array.isArray(out.pages) || out.pages.length === 0)
        errors.push("draft_ready 但 pages 为空");
      if (!out.selected_pattern)
        errors.push("draft_ready 但未给出 selected_pattern");
    }
    if (
      out.status === "needs_input" &&
      !(out.missing_information ?? []).length
    ) {
      warnings.push("status=needs_input 但没有列出 missing_information");
    }
    if (
      out.status === "blocked" &&
      !(out.missing_information ?? []).length &&
      !out.selection_reason
    ) {
      warnings.push("status=blocked 但没有说明阻塞点");
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    checkedAt: new Date().toISOString(),
  };
}

if (typeof module !== "undefined")
  module.exports = { directions, writingDirections, validateOutput, bodyLimit };

function supportsLength(direction, length) {
  return (direction.copyLengths ?? ["short", "long"]).includes(length);
}
function checkDraft(w, assets) {
  const rows = assets.filter((a) => w.ids.includes(a.id));
  const input = {
    request_id: w.id,
    sources: rows,
    facts: rows,
    materials: rows,
  };
  const out = {
    ...w,
    request_id: w.id,
    status: "draft_ready",
    selected_pattern: w.angle,
    claim_evidence: [{ source_ids: w.ids, fact_ids: w.ids }],
    pages: w.ids.map((id) => ({ material_ids: [id], fact_ids: [id] })),
  };
  const result = validateOutput(out, input);
  if (!rows.length) result.errors.push("缺少来源素材");
  if (w.body.length > bodyLimit[w.kind]) result.warnings.push("超过建议篇幅");
  const missing = [...new Set(w.body.match(/\d+(?:\.\d+)?/g) || [])].filter(
    (v) =>
      !rows.some((r) => (r.text.match(/\d+(?:\.\d+)?/g) || []).includes(v)),
  );
  if (missing.length)
    result.warnings.push("原文未找到的数字：" + missing.join("、"));
  result.valid = !result.errors.length;
  return result;
}
if (typeof module !== "undefined") module.exports.checkDraft = checkDraft;
