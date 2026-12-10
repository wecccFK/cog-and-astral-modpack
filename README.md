# 齿轮与星穹 (Cog & Astral) (v1.0.7)

- Minecraft: `1.21.1`
- NeoForge: `21.1.268`
- 规则: `keepInventory = true`，苦力怕防炸方块由 `No Creeper Explosion` 接管。
- 任务体系: **10 章 278 个任务 + 11 张奖励表**（含《重度机械症》风格工厂物流、附魔工业与百件/千件级自动产线大考）。
- 汉化: 全面补齐模组与界面中文补丁（覆盖 65+ 命名空间，无遗漏未翻译词条）。

- 渲染与低延迟增强：已集成仅客户端运行的 **GGTU**（时域超分辨率与 x1.5–x6 帧生成，适配 Sodium + Iris 光影）及 **Reflex AntiLag**（类 NVIDIA Reflex 帧对齐低延迟调度，全显卡可用），并均已配齐简体中文界面润色。

## 光影包
安装后可在「视频设置 → 光影」里二选一（均随 `.mrpack` 自动放入 `shaderpacks/`）：
- `Cog-and-Astral-Shaders` —— 整合包自制光影《星穹齿轮》（已整理为标准 `shaders/` 根目录打包，含黄铜暖色与星穹冷色风格；**注意：仅做过 GLSL 编译校验，尚未游戏内实机验证**）。
- `ComplementaryReimagined_r5.7.1` —— 成熟稳定的通用光影包（实机推荐首选）。

## 客户端与开服构建
- 客户端：从 GitHub Releases 下载 `Cog-and-Astral-1.0.7.mrpack` 拖入 PCL2 / HMCL。
- 服务端：直接下载 Release 中的 `Cog-and-Astral-Server-1.0.7.zip` 解压离线开服；或运行 `node scripts/build-server-pack.mjs` 自动剔除仅客户端扩展并保留 JEI/EMI/Xaero 等服务端联动模组。
