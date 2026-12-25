#!/usr/bin/env node
/**
 * Auto-generates assets/posts/manifest.json from all image files in assets/posts/.
 * Any new social design image dropped into assets/posts/ will automatically appear
 * on the website without editing index.html or js/data.js.
 */
import fs from "node:fs";
import path from "node:path";

const postsDir = path.resolve("assets/posts");
const outPath = path.join(postsDir, "manifest.json");
const exts = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

const files = fs
  .readdirSync(postsDir)
  .filter((f) => exts.has(path.extname(f).toLowerCase()))
  .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

const items = files.map((file) => {
  const stat = fs.statSync(path.join(postsDir, file));
  const cleanTitle = path
    .basename(file, path.extname(file))
    .replace(/^\d+[-_\s]*/, "")
    .replace(/[-_]+/g, " ")
    .trim();
  return {
    file,
    image: `assets/posts/${file}`,
    title: cleanTitle || "تصميم جديد من حملة شبر أخضر",
    addedAt: stat.mtime.toISOString().slice(0, 10),
  };
});

fs.writeFileSync(outPath, JSON.stringify({ updatedAt: new Date().toISOString(), items }, null, 2) + "\n");
console.log(`Synced ${items.length} post images to ${outPath}`);
