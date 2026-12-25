const $ = (s) => document.querySelector(s);
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const uid = () => crypto.randomUUID(),
  main = $("main"),
  dialog = $("dialog");
const initial = [
  [
    "山里的第一间阅览室",
    "空间改造",
    "小禾",
    "山野图书馆把山脚下的旧木屋改成了阅览室。小禾把靠窗的两张长桌拼在一起，给周末的共读会留出位置。",
  ],
  [
    "一只会旅行的书箱",
    "图书漂流",
    "阿青",
    "阿青给木箱装上了两条背带。每周三，志愿者带着箱里的 32 本绘本，在三个村子的借阅点之间轮换。",
  ],
  [
    "河岸边的周末读书会",
    "社区活动",
    "小禾",
    "周六下午，12 位读者在河边围坐，轮流读自己喜欢的一页。散场前，小禾把大家选出的书名写在一张蓝色书签上。",
  ],
  [
    "晚灯下的修书小组",
    "志愿服务",
    "阿青",
    "闭馆后，阿青和两位志愿者留下来修补书脊。他们用旧地图做了 8 张新书衣，把修好的书放回入口的矮架。",
  ],
].map(([title, tag, person, text], i) => ({
  id: "demo" + i,
  title,
  tag,
  person,
  text,
  art: i,
  rights: "allowed",
  reviewed: true,
  status: "verified",
  demo: true,
}));
const key = "open-editorial-studio.v1";
let db = { assets: initial.slice(), works: [] },
  temporary = false;
try {
  db = JSON.parse(localStorage.getItem(key)) || db;
} catch {
  temporary = true;
}
let timer;
function toast(t) {
  const el = $("output");
  el.textContent = t;
  el.style.display = "block";
  clearTimeout(timer);
  timer = setTimeout(() => (el.style.display = "none"), 3400);
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(db));
    temporary = false;
    return true;
  } catch {
    temporary = true;
    toast("浏览器存储不可用或已满，本次改动仅在当前页面有效。请导出备份。");
    return false;
  }
}
const nav = {
  home: "工作台",
  assets: "素材库",
  create: "创作室",
  library: "写作指南",
  works: "我的作品",
};
let page = "home",
  ids = [],
  kind = "long",
  focus = "",
  angle = "dir-001",
  variants = [],
  w,
  search = "",
  live = false,
  cap = {},
  busy = false;
const btn = (a, t, c = "", id = "") =>
  `<button class="${c}" data-act="${a}" data-id="${esc(id)}">${esc(t)}</button>`;
const img = (a) => a?.image || art[a?.art ?? 0];
const chosen = () =>
  ids.map((i) => db.assets.find((a) => a.id === i)).filter(Boolean);
function modal(title, html) {
  dialog.innerHTML = `<div class="row"><h2>${esc(title)}</h2>${btn("close", "✕")}</div>${html}`;
  if (!dialog.open) dialog.showModal();
}
function go(p) {
  window.speechSynthesis?.cancel();
  search = "";
  page = p;
  render();
  window.scrollTo(0, 0);
}
const head = (t, b = "") =>
  `<div class="section row"><h2>${esc(t)}</h2>${b}</div>`;
const empty = (t) => `<div class="empty">${esc(t)}</div>`;
function cards(rows, select = false) {
  return rows.length
    ? `<div class="grid">${rows
        .map(
          (
            a,
          ) => `<article class="card ${select && ids.includes(a.id) ? "selected" : ""}">
<img src="${img(a)}" alt="${esc(a.title)}" data-act="${select ? "pick" : "asset"}" data-id="${a.id}">
<div class="pad"><small>${esc(a.tag)}　·　${esc(a.person || "未分组")} ${a.demo ? " · 虚构示例" : ""}</small>
<h3>${esc(a.title)}</h3><p>${esc(a.text)}</p>
<div class="row">${btn("asset", "查看素材", "", a.id)}${a.rights === "denied" ? '<span class="danger">禁止使用</span>' : select ? btn("pick", ids.includes(a.id) ? "✓ 已选" : "＋ 选择", "outline choose", a.id) : btn("use", "用它创作 ↗", "outline", a.id)}</div></div></article>`,
        )
        .join("")}</div>`
    : empty("暂无素材，试试添加一条记录。");
}
function works(rows) {
  return rows.length
    ? `<div class="stack">${rows.map((r) => `<div class="box row"><div><h3>${esc(r.title)}</h3><small>${esc(r.format)} · ${esc(r.date)} · ${r.history.length} 个存档</small></div><div class="actions">${btn("open", "继续编辑", "outline", r.id)}${btn("delwork", "删除", "danger", r.id)}</div></div>`).join("")}</div>`
    : empty("保存第一份稿件后，就能在这里继续编辑。");
}
function render() {
  $("nav").innerHTML = Object.entries(nav)
    .map(
      ([p, t]) =>
        `<button data-go="${p}" class="${p === page || (p === "create" && ["compare", "edit"].includes(page)) ? "active" : ""}">${t}</button>`,
    )
    .join("");
  $("#mode").textContent = live ? "● 模型模式" : "● 本地模式";
  main.innerHTML = {
    home: () => `<section class="hero"><img src="${art[0]}" alt=""><div class="eyebrow">OPEN EDITORIAL STUDIO</div><h1>让故事从素材里长出来</h1><p>整理一手记录，对比三种写法，完成一篇有出处的稿件。</p><div class="actions">${btn("new", "＋ 开始创作", "primary")}${btn("add", "导入素材", "outline")}</div></section>
${head("最近素材", btn("all", "全部素材  →"))}${cards(db.assets.slice(0, 3))}
${head("近期作品", btn("more", "查看全部  →"))}${works(db.works.slice(0, 3))}`,
    assets: () =>
      head(
        "素材库 · " + db.assets.length,
        btn("add", "＋ 添加素材", "primary"),
      ) +
      `<input type="search" id="search" placeholder="搜索人物、标签、标题或原始记录"><div class="actions toolbar">${[...new Set(db.assets.map((a) => a.person).filter(Boolean))].map((p) => btn("person", p, "outline", p)).join("")}${btn("all", "全部")}</div><div id="results">${cards(db.assets)}</div>`,
    works: () =>
      head("我的作品", btn("new", "＋ 新建作品", "primary")) + works(db.works),
    library: () =>
      head("写作指南") +
      `<div class="grid">${directions.map((d) => `<div class="box"><span class="tag">${d.group}</span><h3>${d.name}</h3><p>${d.summary}</p><details><summary>使用建议</summary>${d.mechanism}<p>${d.caution}</p></details>${btn("angle", "按此方向写 →", "", d.id)}</div>`).join("")}</div>`,
    create: compose,
    compare: comparison,
    edit: editor,
  }[page]();
  if (temporary)
    main.insertAdjacentHTML(
      "afterbegin",
      '<p class="danger">当前仅临时保存，请及时导出。</p>',
    );
}
function compose() {
  return (
    head("选择创作素材", btn("add", "＋ 添加素材", "outline")) +
    `<div class="split"><div>${cards(db.assets, true)}</div><aside class="box sticky"><h3>创作设置 · 已选 ${ids.length} 条</h3>
<label>内容形式</label><select id="kind">${Object.entries(formats)
      .map(
        ([k, v]) =>
          `<option value="${k}" ${kind === k ? "selected" : ""}>${v}</option>`,
      )
      .join("")}</select>
<label>写作方向</label><select id="angle">${directions.map((d) => `<option value="${d.id}" ${d.id === angle ? "selected" : ""}>${d.name}</option>`).join("")}</select>
<p>${directions.find((d) => d.id === angle).summary}</p><label>主题词（可选）</label><input id="focus" maxlength="45" value="${esc(focus)}" placeholder="例如，书箱的一周">
<div class="toolbar">${btn("generate", live ? "用模型生成三版 →" : "生成三版草稿 →", "primary")}</div><small>${live ? "将所选文字发给已配置的模型。" : "本地模板组稿，不联网。请核对原始记录再发布。"}</small></aside></div>`
  );
}
const formats = { long: "长图文", short: "短文案", spoken: "口播脚本" };
function localDrafts(rows, d) {
  const theme =
      focus.trim() ||
      (d.id === "dir-003" && rows[0].person
        ? rows[0].person + "与" + rows[0].title
        : rows[0].title),
    original = rows
      .flatMap((r) => r.text.split(/(?<=[。？！])/u))
      .map((x) => x.trim())
      .filter(Boolean);
  const facts = [...original];
  if (d.id === "dir-005")
    facts.sort((a, b) => Number(/\d/.test(b)) - Number(/\d/.test(a)));
  if (d.id === "dir-002") facts.reverse();
  const lead =
    d.id === "dir-004"
      ? "和你分享一则记录。"
      : kind === "spoken"
        ? "大家好，今天聊聊" + theme + "。"
        : "";
  const tail =
    d.id === "dir-006" ? "\n\n选一段你最想记住的文字，分享给身边的人。" : "";
  const join = kind === "short" ? "" : kind === "spoken" ? "\n" : "\n\n";
  return [
    ["现场记录", theme, facts.join(join)],
    [
      "提问切入",
      theme + "，有什么值得记下？",
      "如果只记住一个细节，会是什么？" +
        join +
        [...facts.slice(-1), ...facts.slice(0, -1)].join(join),
    ],
    [
      "编辑手记",
      "手记｜" + theme,
      "我在记录里标出了这句话：" +
        join +
        "「" +
        facts[0] +
        "」" +
        join +
        facts.slice(1).join(join),
    ],
  ].map(([name, title, text]) => {
    let body = lead + text + tail;
    const limit = bodyLimit[kind] || 800;
    if (body.length > limit) body = body.slice(0, limit - 1) + "…";
    return { name, title, body, ids: rows.map((a) => a.id) };
  });
}
function comparison() {
  return (
    head("对比三版草稿", btn("back", "← 调整素材", "outline")) +
    `<div class="grid">${variants.map((v, i) => `<div class="box variants"><small>0${i + 1}　${esc(v.name)}</small><h3>${esc(v.title)}</h3><div class="read">${esc(v.body)}</div><small>${v.body.length} 字 · ${v.ids.length} 条来源</small>${btn("adopt", "选用这一版 →", "primary", i)}</div>`).join("")}</div>`
  );
}
function editor() {
  return (
    head(
      "编辑稿件",
      `<div class="actions">${variants.length ? btn("compare", "三版对比") : ""}${btn("preview", "预览", "outline")}${btn("save", "保存版本", "primary")}</div>`,
    ) +
    `<div class="split"><div class="box"><small>${esc(w.format)}　/　${esc(w.angle)}　·　<span id="count">${w.body.length}</span> 字</small><input class="title toolbar" id="title" value="${esc(w.title)}"><textarea maxlength="4000" id="body">${esc(w.body)}</textarea><div class="actions">${btn("shorten", "提炼首句", "outline")}${btn("lines", "分句排版", "outline")}${btn("undo", "撤销改写")}${live ? btn("revise", "AI 改稿", "primary") : ""}</div>
<label>编辑备注 / 复盘</label><textarea id="note" placeholder="还要确认哪些细节？">${esc(w.note)}</textarea>
<div class="actions toolbar">${btn("download", "下载文稿", "outline")}${btn("zip", "导出图文包", "primary")}${btn("speech", "试听口播")}${btn("video", "生成短片")}</div></div>
<aside class="stack"><div class="box" id="check">${report()}</div><div class="box"><h3>来源核对</h3>${w.ids
      .map((i) => {
        let a = db.assets.find((x) => x.id === i);
        return a
          ? `<details><summary>${esc(a.title)}</summary><img class="cover" src="${img(a)}"><p>${esc(a.text)}</p></details>`
          : "来源已移除";
      })
      .join("")}</div>
<div class="box"><h3>版本历史</h3>${w.history.map((v, i) => btn("restore", "版本 " + (w.history.length - i) + " · " + v.date, "", i)).join("") || "点击保存版本，留下修改记录。"}</div></aside></div>`
  );
}
function report() {
  let r = checkDraft(w, db.assets);
  return `<h3>${r.valid ? "✓ 引用关系完整" : "请检查来源"}</h3><p class="danger">${esc([...r.errors, ...r.warnings].join(" · "))}</p><small>检查来源编号、使用权限与数字。内容是否符合原意仍需人工确认。</small>`;
}

function assetForm(a) {
  modal(
    a ? "素材详情" : "添加素材",
    `<form id="asset"><label>标题</label><input required maxlength="80" id="at" value="${esc(a?.title)}">
<label>导入 TXT、Markdown、DOCX 或图片</label><input type="file" id="file" accept=".txt,.md,.docx,image/png,image/jpeg,image/webp"><small>文本将填入下方，图片将压缩为封面。请勿导入未获许可的信息。</small>
<img id="thumb" class="cover" style="height:110px" src="${img(a)}">
${live ? '<button type="button" class="outline" id="describe">用模型描述图片</button>' : ""}<label>原始记录 / 图片说明</label><textarea required maxlength="12000" id="text">${esc(a?.text)}</textarea>
<div class="row"><div><label>人物</label><input id="person" value="${esc(a?.person)}"></div><div><label>标签</label><input id="tag" value="${esc(a?.tag)}"></div></div>
<label><input type="checkbox" id="rights" ${a?.rights === "allowed" ? "checked" : ""}> 已获使用许可</label>
<label><input type="checkbox" id="verified" ${a?.reviewed ? "checked" : ""}> 已核实记录与图片说明</label>
<p id="error" class="danger"></p><div class="actions"><button class="primary">保存素材</button>${a ? '<button type="button" id="remove" class="danger">删除</button>' : ""}</div></form>`,
  );
  let image = a?.image;
  if (live)
    $("#describe").onclick = async (e) => {
      const b = e.target;
      if (!image || !$("#rights").checked)
        return ($("#error").textContent = "请先选择图片，确认有权使用。");
      if (!confirm("将压缩后的图片发送给配置的模型，并将描述追加到原始记录？"))
        return;
      b.disabled = true;
      b.textContent = "正在分析…";
      try {
        const data = await api("describe", { image });
        if (typeof data.description !== "string") throw Error();
        if (!b.isConnected) return;
        $("#text").value = ($("#text").value + "\n" + data.description).trim();
        $("#verified").checked = false;
        $("#error").textContent = "请人工核对描述。";
      } catch {
        if (b.isConnected)
          $("#error").textContent = "分析失败，请确认模型支持图片。";
      } finally {
        b.disabled = false;
        b.textContent = "用模型描述图片";
      }
    };
  $("#file").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const submit = $("#asset .primary");
    submit.disabled = true;
    try {
      $("#rights").checked = false;
      $("#verified").checked = false;
      if (f.size > 8e6) throw Error("请使用 8 MB 以内的文件");
      if (f.type.startsWith("image/")) {
        const pic = await createImageBitmap(f),
          canvas = document.createElement("canvas"),
          k = Math.min(1, 960 / Math.max(pic.width, pic.height));
        canvas.width = pic.width * k;
        canvas.height = pic.height * k;
        canvas
          .getContext("2d")
          .drawImage(pic, 0, 0, canvas.width, canvas.height);
        pic.close();
        image = canvas.toDataURL("image/jpeg", 0.8);
        $("#thumb").src = image;
      } else if (/\.docx$/i.test(f.name)) {
        const z = await JSZip.loadAsync(f),
          entry = z.file("word/document.xml");
        if (!entry || entry._data.uncompressedSize > 6e6)
          throw Error("文档无效或过大");
        const doc = new DOMParser().parseFromString(
          await entry.async("text"),
          "application/xml",
        );
        $("#text").value = [...doc.getElementsByTagNameNS("*", "p")]
          .map((p) => p.textContent)
          .join("\n")
          .trim();
      } else if (/\.(md|txt)$/i.test(f.name)) $("#text").value = await f.text();
      else throw Error("文件格式不支持");
      if (!$("#at").value) $("#at").value = f.name.replace(/\.[^.]+$/, "");
      $("#error").textContent = "";
    } catch (err) {
      $("#error").textContent = err.message;
    } finally {
      submit.disabled = false;
    }
  };
  if (a)
    $("#remove").onclick = () => {
      if (db.works.some((v) => v.ids.includes(a.id)))
        return alert("已有作品引用此素材，请先处理关联作品。");
      if (!confirm("删除这条素材？")) return;
      db.assets = db.assets.filter((v) => v.id !== a.id);
      ids = ids.filter((i) => i !== a.id);
      dialog.close();
      save();
      render();
    };
  $("#asset").onsubmit = (e) => {
    e.preventDefault();
    const val = (id) => $("#" + id).value.trim(),
      v = {
        id: a?.id || uid(),
        title: val("at"),
        text: val("text"),
        person: val("person"),
        tag: val("tag") || "记录",
        image,
        art: a?.art || 0,
        rights: $("#rights").checked ? "allowed" : "denied",
        reviewed: $("#verified").checked,
      };
    if (!v.title || !v.text || v.text.length > 12000)
      return ($("#error").textContent = "请填写标题和 1 至 12000 字的记录");
    v.status = v.reviewed ? "verified" : "unverified";
    db.assets = [v, ...db.assets.filter((x) => x.id !== v.id)];
    ids = ids.filter((i) => i !== v.id);
    if (page === "create" && v.rights === "allowed") ids.push(v.id);
    dialog.close();
    if (save()) toast("已保存到本浏览器");
    render();
  };
}
function download(data, name, type = "text/plain;charset=utf-8") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    data instanceof Blob ? data : new Blob([data], { type }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(Error("图片加载失败"));
    i.src = src;
  });
}
function wrap(ctx, text, width) {
  let line = "",
    ret = [];
  for (const c of text) {
    if (c === "\n" || ctx.measureText(line + c).width > width) {
      ret.push(line);
      line = "";
    }
    if (c !== "\n") line += c;
  }
  if (line) ret.push(line);
  return ret;
}
function poster(pic, title, text, index) {
  const c = document.createElement("canvas");
  c.width = 900;
  c.height = 1200;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#f8f3df";
  ctx.fillRect(0, 0, 900, 1200);
  let k = Math.max(900 / pic.width, 540 / pic.height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 900, 540);
  ctx.clip();
  ctx.drawImage(
    pic,
    (900 - pic.width * k) / 2,
    (540 - pic.height * k) / 2,
    pic.width * k,
    pic.height * k,
  );
  ctx.restore();
  ctx.fillStyle = "#174937";
  ctx.font = "bold 45px sans-serif";
  wrap(ctx, title, 780)
    .slice(0, 2)
    .forEach((v, j) => ctx.fillText(v, 55, 625 + j * 60));
  ctx.font = "32px sans-serif";
  wrap(ctx, text, 780)
    .slice(0, 7)
    .forEach((v, j) => ctx.fillText(v, 55, 773 + j * 50));
  ctx.font = "22px sans-serif";
  ctx.fillText(
    "山野编辑部   /   " + String(index + 1).padStart(2, "0"),
    55,
    1150,
  );
  return c;
}
function sources() {
  return w.ids.map((id) => db.assets.find((a) => a.id === id)).filter(Boolean);
}
async function slides() {
  if (w.body.length > 4000 || w.body.split(/\n/).length > 100)
    throw Error("请将单篇图文控制在 4000 字和 100 行内");
  let pics = await Promise.all(sources().map((a) => loadImage(img(a))));
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = "32px sans-serif";
  const lines = wrap(ctx, w.body.replace(/\n+/g, "\n"), 775),
    size = Math.min(7, Math.ceil(lines.length / pics.length)) || 1;
  let ret = [];
  for (let i = 0; i < lines.length; i += size)
    ret.push(
      poster(
        pics[ret.length % pics.length],
        w.title,
        lines.slice(i, i + size).join("\n"),
        ret.length,
      ),
    );
  return ret;
}
async function api(action, payload) {
  const r = await fetch("/api/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw Error("本地服务处理失败，请检查模型配置或系统语音。");
  return action === "voice" ? r.arrayBuffer() : r.json();
}
async function movie() {
  if (!window.MediaRecorder) throw Error("请使用新版 Edge 或 Chrome 生成短片");
  const voice =
    cap.voice &&
    confirm("使用 macOS 系统语音生成配音？取消则生成无声字幕短片。");
  const sound = voice ? new AudioContext() : null;
  try {
    if (sound) await sound.resume();
    const frames = await slides(),
      canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1200;
    const ctx = canvas.getContext("2d"),
      stream = canvas.captureStream(15),
      chunks = [];
    let seconds = frames.length * 4,
      node;
    if (sound) {
      const buffer = await sound.decodeAudioData(
        await api("voice", { text: w.title + "。" + w.body }),
      );
      node = sound.createBufferSource();
      node.buffer = buffer;
      const dest = sound.createMediaStreamDestination();
      node.connect(dest);
      stream.addTrack(dest.stream.getAudioTracks()[0]);
      seconds = buffer.duration + 0.4;
    }
    const rec = new MediaRecorder(stream),
      done = new Promise((ok, fail) => {
        rec.onstop = ok;
        rec.onerror = fail;
      });
    rec.ondataavailable = (e) => chunks.push(e.data);
    modal(
      "正在合成短片",
      '<p>请保持页面在前台。关闭窗口可取消。</p><progress style="width:100%" max="1"></progress>',
    );
    const start = performance.now();
    ctx.drawImage(frames[0], 0, 0);
    rec.start();
    node?.start();
    while (dialog.open && $("progress")) {
      let f = (performance.now() - start) / (seconds * 1000);
      if (f >= 1) break;
      ctx.drawImage(frames[Math.floor(f * frames.length)], 0, 0);
      $("progress").value = f;
      await new Promise((r) => setTimeout(r, 66));
    }
    rec.stop();
    await done;
    stream.getTracks().forEach((t) => t.stop());
    if (dialog.open && $("progress")) {
      dialog.close();
      download(
        new Blob(chunks, { type: rec.mimeType }),
        rec.mimeType.includes("mp4") ? "短片.mp4" : "短片.webm",
      );
    }
  } finally {
    await sound?.close();
  }
}
let undo = "",
  dirty = false;
function changed() {
  dirty = true;
  $("#count").textContent = w.body.length;
  $("#check").innerHTML = report();
}
function leave() {
  return !dirty || confirm("稿件尚未保存，确认放弃当前改动？");
}
window.onbeforeunload = (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = true;
  }
};
document.addEventListener("input", (e) => {
  const { id, value } = e.target;
  if (id === "search")
    $("#results").innerHTML = cards(
      db.assets.filter((a) =>
        [a.title, a.tag, a.person, a.text].join(" ").includes(value.trim()),
      ),
    );
  if (id === "kind") kind = value;
  if (id === "focus") focus = value;
  if (id === "angle") {
    angle = value;
    render();
  }
  if (["body", "title", "note"].includes(id)) {
    w[id] = value;
    changed();
  }
});
async function action(a, id) {
  const row = db.assets.find((v) => v.id === id);
  if (
    [
      "download",
      "zip",
      "speech",
      "video",
      "save",
      "preview",
      "revise",
    ].includes(a) &&
    !checkDraft(w, db.assets).valid
  )
    throw Error("请先解决标题、正文或来源问题");
  switch (a) {
    case "settings":
      modal(
        "工作区设置",
        `<p>当前浏览器独立保存数据。示例故事均为虚构，清除浏览器数据会丢失改动。</p><div class="toolbar">${cap.ai ? btn("toggle", live ? "切回本地模板" : "启用模型生成", "primary") : "当前使用离线模板。按 README 启动本地服务并配置模型，即可启用 AI 生成和改稿。"}</div><p>${cap.voice ? "macOS 配音可用" : "离线短片使用字幕，配音需在 macOS 启动本地服务。"}</p><div class="actions toolbar">${btn("backup", "导出工作区", "outline")}${btn("reset", "清空工作区", "danger")}${btn("demo", "补回虚构示例")}</div>`,
      );
      break;
    case "toggle":
      live = !live;
      dialog.close();
      render();
      break;
    case "reset":
      if (confirm("清除本浏览器中全部素材、作品和版本？")) {
        db = { assets: [], works: [] };
        ids = [];
        dirty = false;
        variants = [];
        w = null;
        save();
        dialog.close();
        go("home");
      }
      break;
    case "demo":
      db.assets.push(
        ...initial.filter((x) => !db.assets.some((y) => y.id === x.id)),
      );
      save();
      dialog.close();
      render();
      break;
    case "backup":
      if (!confirm("导出含图片、人物和全部稿件的本地 JSON？请妥善保管。"))
        break;
      download(JSON.stringify(db, null, 2), "工作区.json", "application/json");
      break;
    case "close":
      dialog.close();
      break;
    case "all":
      go("assets");
      break;
    case "more":
      go("works");
      break;
    case "add":
      assetForm();
      break;
    case "asset":
      assetForm(row);
      break;
    case "person":
      $("#search").value = id;
      $("#search").dispatchEvent(new Event("input", { bubbles: true }));
      break;
    case "pick":
      ids = ids.includes(id)
        ? ids.filter((i) => i !== id)
        : row.rights === "allowed"
          ? [...ids, id]
          : ids;
      render();
      break;
    case "new":
    case "use":
    case "angle":
      ids = row ? [id] : [];
      focus = "";
      angle = a === "angle" ? id : "dir-001";
      go("create");
      break;
    case "back":
      go("create");
      break;
    case "generate": {
      const rows = chosen();
      if (!rows.length) throw Error("请先选择至少一条素材");
      const d = writingDirections(directions, [angle], kind)[0];
      if (rows.some((a) => a.rights === "denied")) throw Error("素材未获授权");
      if (live) {
        if (!confirm("将所选素材的标题、记录和主题发给配置的模型？")) return;
        const res = await api("generate", {
          format: formats[kind],
          focus,
          direction: d,
          sources: rows.map(({ id, title, text }) => ({ id, title, text })),
        });
        if (
          !Array.isArray(res.variants) ||
          res.variants.length !== 3 ||
          !res.variants.every(
            (v) =>
              typeof v.title === "string" &&
              typeof v.body === "string" &&
              v.body.trim() &&
              Array.isArray(v.ids) &&
              v.ids.length &&
              v.ids.every((i) => ids.includes(i)),
          )
        )
          throw Error("模型未返回三份有来源的稿件，请检查素材或重试");
        variants = res.variants;
      } else variants = localDrafts(rows, d);
      go("compare");
      break;
    }
    case "compare":
      if (leave()) {
        dirty = false;
        go("compare");
      }
      break;
    case "adopt": {
      const v = variants[id];
      w = {
        id: uid(),
        title: v.title,
        body: v.body,
        ids: v.ids,
        angle: v.name,
        kind,
        format: formats[kind],
        history: [],
        note: "",
      };
      undo = "";
      dirty = true;
      go("edit");
      break;
    }
    case "save":
      w.date = new Date().toLocaleString("zh-CN");
      w.history.unshift({
        title: w.title,
        body: w.body,
        note: w.note,
        date: w.date,
      });
      db.works = [structuredClone(w), ...db.works.filter((v) => v.id !== w.id)];
      if (save()) {
        dirty = false;
        toast("已保存版本 " + w.history.length);
      }
      render();
      break;
    case "open":
      w = structuredClone(db.works.find((v) => v.id === id));
      undo = "";
      variants = [];
      dirty = false;
      go("edit");
      break;
    case "delwork":
      if (confirm("删除作品及全部版本？")) {
        db.works = db.works.filter((v) => v.id !== id);
        save();
        render();
      }
      break;
    case "restore":
      modal(
        "对照历史版本",
        `<small>当前稿件</small><h3>${esc(w.title)}</h3><div class="read">${esc(w.body)}</div><hr><small>历史存档</small><h3>${esc(w.history[id].title)}</h3><div class="read">${esc(w.history[id].body)}</div>${btn("accept", "恢复这一版", "primary", id)}`,
      );
      break;
    case "accept":
      Object.assign(w, w.history[id]);
      dirty = true;
      dialog.close();
      render();
      break;
    case "preview":
      modal(
        "稿件预览",
        `<img class="cover toolbar" src="${img(sources()[0])}"><h2>${esc(w.title)}</h2><div class="read toolbar">${esc(w.body)}</div>`,
      );
      break;
    case "shorten":
    case "lines":
    case "undo":
    case "revise": {
      let next = undo;
      if (a === "shorten") next = w.body.split(/(?<=[。！？])/)[0];
      if (a === "lines")
        next = w.body.replace(/([。！？])\s*/g, "$1\n\n").trim();
      if (a === "revise") {
        let instruction = prompt(
          "输入修改要求，确认后将正文与来源文字发送给配置的模型",
        );
        if (!instruction) return;
        next = (
          await api("revise", {
            instruction,
            body: w.body,
            sources: sources().map((r) => r.text),
          })
        ).body;
      }
      if (!next || typeof next !== "string" || next === w.body)
        return toast("没有可应用的修改");
      undo = w.body;
      w.body = next;
      dirty = true;
      render();
      break;
    }
    case "speech":
      if (!window.speechSynthesis) throw Error("当前浏览器不支持朗读");
      if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
        break;
      }
      {
        const speech = new SpeechSynthesisUtterance(w.body);
        speech.lang = "zh-CN";
        speech.voice =
          speechSynthesis
            .getVoices()
            .find((v) => v.lang.startsWith("zh") && v.localService) || null;
        if (!speech.voice)
          throw Error("未找到本地中文语音，请检查系统语音设置");
        speechSynthesis.speak(speech);
      }
      break;
    case "download":
      download(w.title + "\n\n" + w.body, "稿件.txt");
      break;
    case "zip": {
      const z = new JSZip();
      z.file("稿件.md", "# " + w.title + "\n\n" + w.body);
      const frames = await slides();
      for (const [i, f] of frames.entries())
        z.file("page-" + (i + 1) + ".png", f.toDataURL().split(",")[1], {
          base64: true,
        });
      download(await z.generateAsync({ type: "blob" }), "图文包.zip");
      break;
    }
    case "video":
      await movie();
      break;
  }
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-act],[data-go]");
  if (!b) return;
  if (b.dataset.act === "close") {
    dialog.close();
    return;
  }
  if (busy) return;
  if (b.dataset.go) {
    if (leave()) {
      dirty = false;
      go(b.dataset.go);
    }
    return;
  }
  busy = true;
  const old = b.textContent;
  if (["generate", "video", "zip", "revise"].includes(b.dataset.act))
    b.textContent = "处理中…";
  try {
    await action(b.dataset.act, b.dataset.id);
  } catch (err) {
    toast(err.message);
  } finally {
    busy = false;
    if (b.isConnected && b.textContent === "处理中…") b.textContent = old;
  }
});
render();
if (location.protocol === "http:")
  fetch("/api/status")
    .then((r) => r.json())
    .then((v) => (cap = v))
    .catch(() => {});
