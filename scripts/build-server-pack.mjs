#!/usr/bin/env node
/**
 * Cog & Astral 服务端自动分拣与 FTB Maven 套件拉取脚本
 * 用法:
 *   node scripts/build-server-pack.mjs --fetch-ftb-only
 *   node scripts/build-server-pack.mjs [--out=server-pack-out]
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const outArg = process.argv.find(a => a.startsWith('--out='));
const fetchFtbOnly = process.argv.includes('--fetch-ftb-only');
const INDEX_PATH = path.resolve('modrinth.index.json');
const FTB_MANIFEST_PATH = path.resolve('ftb-mods.json');
const OVERRIDES_DIR = path.resolve('overrides');
const SERVER_OUT = path.resolve(outArg ? outArg.slice('--out='.length) : 'server-pack-out');

async function downloadWithRetry(url, expectedSha1, retries = 3) {
  let lastErr;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 CogAndAstral-ServerPackBuilder/1.0' },
        signal: AbortSignal.timeout(45000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (expectedSha1) {
        const actual = crypto.createHash('sha1').update(buf).digest('hex');
        if (actual !== expectedSha1) {
          throw new Error(`SHA-1 mismatch (${actual} !== ${expectedSha1})`);
        }
      }
      return buf;
    } catch (err) {
      lastErr = err;
      await new Promise(r => setTimeout(r, attempt * 1000));
    }
  }
  throw lastErr;
}

async function ensureFtbModsInDir(targetModsDir) {
  if (!fs.existsSync(FTB_MANIFEST_PATH)) return 0;
  const ftbMods = JSON.parse(fs.readFileSync(FTB_MANIFEST_PATH, 'utf8'));
  fs.mkdirSync(targetModsDir, { recursive: true });
  let count = 0;
  for (const mod of ftbMods) {
    const dest = path.join(targetModsDir, mod.filename);
    if (!fs.existsSync(dest)) {
      console.log(`Downloading FTB Maven artifact ${mod.filename}...`);
      const buf = await downloadWithRetry(mod.url, mod.sha1);
      fs.writeFileSync(dest, buf);
    }
    count++;
  }
  return count;
}

async function main() {
  const overridesModsDir = path.join(OVERRIDES_DIR, 'mods');
  const ftbCount = await ensureFtbModsInDir(overridesModsDir);
  if (fetchFtbOnly) {
    console.log(`[FTB] 已下载并校验 ${ftbCount} 个 FTB NeoForge 1.21.1 组件到 ${overridesModsDir}`);
    return;
  }

  if (!fs.existsSync(INDEX_PATH)) {
    throw new Error('未找到 modrinth.index.json');
  }
  const index = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
  const serverModsDir = path.join(SERVER_OUT, 'mods');
  fs.mkdirSync(serverModsDir, { recursive: true });

  // 保留所有兼容服务端的模组（含 JEI/EMI/Xaero 等 optional 服务端联动），仅剔除 client-only（unsupported）
  const serverFiles = index.files.filter(f => f.env?.server !== 'unsupported');
  const skippedFiles = index.files.filter(f => f.env?.server === 'unsupported');

  console.log(`[ServerPack] 总索引: ${index.files.length} | 服务端保留: ${serverFiles.length} | 已剔除客户端: ${skippedFiles.length} | FTB 套件: ${ftbCount}`);

  // Concurrency pool (6 workers)
  const queue = [...serverFiles];
  const workers = Array.from({ length: 6 }, async () => {
    while (queue.length > 0) {
      const file = queue.shift();
      if (!file) continue;
      const filename = path.basename(file.path);
      const dest = path.join(serverModsDir, filename);
      if (fs.existsSync(dest)) continue;
      const url = file.downloads?.[0];
      if (!url) continue;
      console.log(`Downloading ${filename}...`);
      const buf = await downloadWithRetry(url, file.hashes?.sha1);
      fs.writeFileSync(dest, buf);
    }
  });
  await Promise.all(workers);

  // 复制服务端需要的 overrides（跳过光影、材质包与客户端说明）
  const skipTopDirs = new Set(['shaderpacks', 'resourcepacks', 'README_COG_ASTRAL.md']);
  if (fs.existsSync(OVERRIDES_DIR)) {
    for (const entry of fs.readdirSync(OVERRIDES_DIR)) {
      if (skipTopDirs.has(entry)) continue;
      fs.cpSync(path.join(OVERRIDES_DIR, entry), path.join(SERVER_OUT, entry), { recursive: true, force: true });
    }
  }
  const readmeTxt = path.join(serverModsDir, 'README.txt');
  if (fs.existsSync(readmeTxt)) fs.unlinkSync(readmeTxt);

  // 写入推荐开服 JVM 参数、server.properties 与说明文档
  fs.writeFileSync(
    path.join(SERVER_OUT, 'user_jvm_args.txt'),
    `# Cog & Astral 推荐开服内存与 G1GC 参数（请按服务器物理内存调整 -Xms 与 -Xmx）
-Dfile.encoding=UTF-8
-Xms4G
-Xmx8G
-XX:+UseG1GC
-XX:+ParallelRefProcEnabled
-XX:MaxGCPauseMillis=200
-XX:+UnlockExperimentalVMOptions
-XX:+DisableExplicitGC
-XX:G1NewSizePercent=30
-XX:G1MaxNewSizePercent=40
-XX:G1HeapRegionSize=8M
-XX:G1ReservePercent=20
-XX:G1HeapWastePercent=5
-XX:G1MixedGCCountTarget=4
-XX:InitiatingHeapOccupancyPercent=15
-XX:G1MixedGCLiveThresholdPercent=90
-XX:G1RSetUpdatingPauseTimePercent=5
-XX:SurvivorRatio=32
-XX:+PerfDisableSharedMem
-XX:MaxTenuringThreshold=1
`,
    'utf8'
  );

  const serverPropsPath = path.join(SERVER_OUT, 'server.properties');
  if (!fs.existsSync(serverPropsPath)) {
    fs.writeFileSync(
      serverPropsPath,
      `# Cog & Astral Default Server Properties
motd=\u00a76[Cog & Astral]\u00a7f 1.21.1 NeoForge
difficulty=normal
gamemode=survival
max-players=12
view-distance=10
simulation-distance=8
allow-flight=true
enable-command-block=true
spawn-protection=0
online-mode=true
`,
      'utf8'
    );
  }

  const eulaPath = path.join(SERVER_OUT, 'eula.txt');
  if (!fs.existsSync(eulaPath)) {
    fs.writeFileSync(
      eulaPath,
      `# 请阅读 Mojang EULA (https://aka.ms/MinecraftEULA) 后将下方 false 改为 true 再启动开服脚本
eula=false
`,
      'utf8'
    );
  }

  fs.writeFileSync(
    path.join(SERVER_OUT, '开服必读_README.txt'),
    `《齿轮与星穹 (Cog & Astral)》v${index.versionId} 离线全量开服包
==========================================================
- Minecraft: ${index.dependencies?.minecraft || '1.21.1'}
- NeoForge:  ${index.dependencies?.neoforge || '21.1.268'} (已预装全量 libraries 运行库)
- 服务端 Mod: ${serverFiles.length} 个 Modrinth 服务端 Mod + ${ftbCount} 个 FTB 任务/小队套件 + cogastral 自研核心 Mod

开服步骤（服务器无需联网下载任何文件）：
1. 确保服务器已安装 Java 21（推荐 Eclipse Temurin JDK 21）。
2. 打开 eula.txt，将 eula=false 改为 eula=true 并保存。
3. （可选）编辑 user_jvm_args.txt 调整开服分配内存（默认 -Xms4G -Xmx8G）。
4. （可选）编辑 server.properties（若联机玩家使用离线账号，请将 online-mode=true 改为 false）。
5. 启动服务器：
   - Windows：双击运行 run.bat
   - Linux：执行 chmod +x run.sh && ./run.sh
`,
    'utf8'
  );

  console.log(`[ServerPack] 离线开服目录已就绪: ${SERVER_OUT}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
