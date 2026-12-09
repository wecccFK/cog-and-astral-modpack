#!/usr/bin/env node
/**
 * Cog & Astral 服务端自动分拣脚本
 * 用法: node scripts/build-server-pack.mjs
 * 功能: 解析 modrinth.index.json，仅下载 env.server !== "unsupported" 的双端/服务端 Mod，
 *       并复制 overrides/（自动跳过 shaderpacks 与 resourcepacks）。
 */
import fs from 'node:fs';
import path from 'node:path';

const INDEX_PATH = path.resolve('modrinth.index.json');
const OVERRIDES_DIR = path.resolve('overrides');
const SERVER_OUT = path.resolve('server-pack-out');

async function main() {
  if (!fs.existsSync(INDEX_PATH)) {
    throw new Error('未找到 modrinth.index.json');
  }
  const index = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
  const serverModsDir = path.join(SERVER_OUT, 'mods');
  fs.mkdirSync(serverModsDir, { recursive: true });

  const serverFiles = index.files.filter(f => f.env?.server !== 'unsupported');
  const skippedFiles = index.files.filter(f => f.env?.server === 'unsupported');

  console.log(`[ServerPack] 总索引: ${index.files.length} | 服务端保留: ${serverFiles.length} | 已剔除客户端: ${skippedFiles.length}`);

  for (const file of serverFiles) {
    const filename = path.basename(file.path);
    const dest = path.join(serverModsDir, filename);
    if (fs.existsSync(dest)) continue;
    const url = file.downloads?.[0];
    if (!url) continue;
    console.log(`Downloading ${filename}...`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`下载失败 ${filename}: HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(dest, buf);
  }

  // 复制服务端需要的 overrides（跳过光影与材质包）
  const skipTopDirs = new Set(['shaderpacks', 'resourcepacks']);
  if (fs.existsSync(OVERRIDES_DIR)) {
    for (const entry of fs.readdirSync(OVERRIDES_DIR)) {
      if (skipTopDirs.has(entry)) continue;
      fs.cpSync(path.join(OVERRIDES_DIR, entry), path.join(SERVER_OUT, entry), { recursive: true, force: true });
    }
  }
  console.log(`[ServerPack] 开服目录已就绪: ${SERVER_OUT}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
