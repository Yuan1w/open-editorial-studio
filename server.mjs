import { createServer } from "node:http";
import { readFile, writeFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { execFile } from "node:child_process";
import { createRequire } from "node:module";
const exec = promisify(execFile);
const { directions } = createRequire(import.meta.url)("./web/editorial.js");
const port = Number(process.env.PORT || 8797),
  host = "127.0.0.1:" + port;
const {
  LLM_API_KEY,
  LLM_MODEL,
  LLM_BASE_URL = "https://api.openai.com/v1",
} = process.env;
const ai = Boolean(LLM_API_KEY && LLM_MODEL),
  voice = process.platform === "darwin";
const files = [
  "/index.html",
  "/web/style.css",
  "/web/art.js",
  "/web/editorial.js",
  "/web/app.js",
  "/web/vendor/jszip.min.js",
];
async function speak(text) {
  if (!voice || typeof text !== "string" || !text.trim() || text.length > 5000)
    throw Error();
  const dir = await mkdtemp(join(tmpdir(), "studio-"));
  try {
    const src = join(dir, "draft.txt"),
      audio = join(dir, "audio.aiff"),
      dest = join(dir, "audio.wav");
    await writeFile(src, text);
    await exec(
      "/usr/bin/say",
      ["-v", "Tingting", "-r", "190", "-f", src, "-o", audio],
      { timeout: 90000 },
    );
    await exec(
      "/usr/bin/afconvert",
      ["-f", "WAVE", "-d", "LEI16", audio, dest],
      { timeout: 30000 },
    );
    return await readFile(dest);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
async function model(name, data) {
  if (!ai) throw Error();
  const url = new URL(LLM_BASE_URL.replace(/\/+$/, "") + "/chat/completions");
  if (
    url.protocol !== "https:" &&
    !["127.0.0.1", "localhost"].includes(url.hostname)
  )
    throw Error();
  const rules = await readFile(
    new URL("./skills/" + name + ".md", import.meta.url),
    "utf8",
  );
  if (name === "generate")
    data.direction = directions.find((d) => d.id === data.direction?.id);
  let content = JSON.stringify(data);
  if (name === "describe") {
    if (
      typeof data.image !== "string" ||
      !/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(data.image)
    )
      throw Error();
    content = [
      { type: "text", text: "提取可见画面信息。" },
      { type: "image_url", image_url: { url: data.image } },
    ];
  }
  const res = await fetch(url, {
    method: "POST",
    redirect: "error",
    headers: {
      Authorization: "Bearer " + LLM_API_KEY,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(90000),
    body: JSON.stringify({
      model: LLM_MODEL,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: rules },
        { role: "user", content },
      ],
    }),
  });
  if (!res.ok) throw Error();
  return JSON.parse((await res.json()).choices[0].message.content);
}
let running = false;
createServer(async (req, res) => {
  function send(code, data, type = "application/json") {
    res.writeHead(code, {
      "Content-Type": type,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy":
        "default-src 'self'; img-src data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
    });
    res.end(data);
  }
  if (
    req.headers.host !== host ||
    (req.headers.origin && req.headers.origin !== "http://" + host)
  )
    return send(403, "{}");
  const path = req.url === "/" ? "/index.html" : req.url;
  try {
    if (req.method === "GET" && files.includes(path))
      return send(
        200,
        await readFile(new URL("." + path, import.meta.url)),
        { html: "text/html", css: "text/css", js: "text/javascript" }[
          path.split(".").pop()
        ] + "; charset=utf-8",
      );
    if (req.method === "GET" && path === "/api/status")
      return send(200, JSON.stringify({ ai, voice }));
    if (
      req.method !== "POST" ||
      !["/api/generate", "/api/revise", "/api/voice", "/api/describe"].includes(
        path,
      ) ||
      req.headers["content-type"] !== "application/json"
    )
      return send(404, "{}");
    if (running) return send(429, "{}");
    running = true;
    try {
      let raw = "";
      req.setEncoding("utf8");
      for await (const part of req) {
        raw += part;
        if (raw.length > (path === "/api/describe" ? 2000000 : 120000))
          return send(413, "{}");
      }
      const input = JSON.parse(raw);
      if (path === "/api/voice")
        return send(200, await speak(input.text), "audio/wav");
      return send(200, JSON.stringify(await model(path.slice(5), input)));
    } finally {
      running = false;
    }
  } catch {
    send(500, "{}");
  }
}).listen(port, "127.0.0.1", () => console.log("http://" + host));
