import fs from "fs";
import path from "path";

const root = path.join(process.cwd(), "public", "products");
const exts = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

function walk(dir, list = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, list);
    else if (exts.has(path.extname(e.name).toLowerCase())) list.push(p);
  }
  return list;
}

const files = walk(root).sort();
console.log("COUNT:", files.length);
for (const f of files) {
  console.log(f.replace(process.cwd() + path.sep + "public", "").replace(/\\/g, "/"));
}
