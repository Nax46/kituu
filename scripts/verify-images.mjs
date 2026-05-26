import fs from "fs";
import path from "path";

const publicDir = path.join(process.cwd(), "public");
const data = fs.readFileSync(path.join(process.cwd(), "src/lib/data.ts"), "utf8");
const paths = [...data.matchAll(/image:\s*"([^"]+)"/g)].map((m) => m[1]);

const missing = [];
for (const p of paths) {
  const file = path.join(publicDir, p.replace(/^\//, ""));
  if (!fs.existsSync(file)) missing.push(p);
}

console.log("Total:", paths.length);
console.log("Missing:", missing.length);
missing.forEach((m) => console.log(m));
