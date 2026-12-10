# 齿轮与星穹 (Cog & Astral) (v1.0.5)

- Minecraft: `1.21.1`
- NeoForge: `21.1.268`
- 规则: `keepInventory = true`，苦力怕防炸方块由 `No Creeper Explosion` 接管。

## 光影包
安装后可在「视频设置 → 光影」里二选一（均随 `.mrpack` 自动放入 `shaderpacks/`）：
- `Cog-and-Astral-Shaders` —— 整合包自制光影《星穹齿轮》（黄铜暖色 + 星穹冷色，含实时阴影、程序化星空/星环、水面反射、泛光与调色）。参数集中在压缩包内 `shaders/lib/config.glsl`。
- `ComplementaryReimagined_r5.7.1` —— 之前的通用光影包，作为备选保留。

## 客户端与开服构建
- 客户端：从 GitHub Releases 下载 `.mrpack` 拖入 PCL2。
- 服务端：运行 `node scripts/build-server-pack.mjs` 自动过滤仅客户端扩展。
