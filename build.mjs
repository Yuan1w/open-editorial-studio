import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
const read = (path) => readFileSync(path, "utf8");
const html = read("index.html")
  .replace(
    /<link rel="stylesheet" href="([^"]+)"\s*\/?>/g,
    (_, file) => "<style>" + read(file) + "</style>",
  )
  .replace(
    /<script src="([^"]+)"><\/script>/g,
    (_, file) => "<script>" + read(file) + "</script>",
  );
if (
  /<(?:link|script)[^>]+(?:href|src)="web\//.test(html) ||
  !html.includes("<style>")
)
  throw Error("Unbundled dependencies");
mkdirSync("dist", { recursive: true });
const notice = read("web/vendor/LICENSE.markdown").split("THE SOFTWARE.")[0] + "THE SOFTWARE.";
writeFileSync("dist/studio.html", html+"\n<!-- JSZip\n"+notice+"\n-->");
