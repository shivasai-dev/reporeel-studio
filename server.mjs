import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const port = Number(process.env.PORT || 4177);
const root = join(process.cwd(), "public");

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function resolvePath(urlPath) {
  const cleanPath = urlPath.split("?")[0] === "/" ? "/index.html" : urlPath.split("?")[0];
  const resolved = normalize(join(root, decodeURIComponent(cleanPath)));
  if (!resolved.startsWith(root)) {
    return join(root, "index.html");
  }
  return resolved;
}

createServer(async (request, response) => {
  try {
    const filePath = resolvePath(request.url || "/");
    const content = await readFile(filePath);
    response.writeHead(200, { "content-type": mime[extname(filePath)] || "text/plain; charset=utf-8" });
    response.end(content);
  } catch (error) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
}).listen(port, () => {
  console.log(`RepoReel Studio is running at http://localhost:${port}`);
});
