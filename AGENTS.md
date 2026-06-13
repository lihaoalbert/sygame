# AGENTS.md — SyGame 项目 AI 协作指南

> 写给后续接手 SyGame 的 AI 协作者（Claude / Codex / 其他）使用。
> 用户在 `lihao`（git config: `lilhaoalbert`）主导；该文件与 `PRD.md` / `README.md` / `docs/` 同级，作为 AI 视角的"项目速查 + 工作守则"。

---

## 0. 一句话定位

**SyGame = AI 离线预渲染视频 + 轻量 Cocos 引擎**的跨平台互动影游框架，目标平台为微信 / 抖音 / 快手小游戏 + Web Demo。

- **画面**：可灵 / Vidu / Sora / Runway + LoRA 离线生成，托管阿里云 CDN
- **引擎**：Cocos Creator 3.8 只做"视频播放 + 分支选择 + 进度存档 + 广告变现"
- **配置驱动**：`config.json` + HMAC-SHA256 签名描述全部剧情，**无后端**
- **单人可执行**：AI 视频制作 + 软件开发两人即可推动全程

---

## 1. 仓库结构（必须搞清楚）

```
sygame/
├── PRD.md                       # 产品需求文档 v2.1（874 行，16 章，**事实源**）
├── README.md                    # 架构图 + 快速开始 + 文档索引（人读）
├── AGENTS.md                    # 本文件（AI 读）
├── docs/
│   ├── config.schema.json       # config.json JSON Schema（Draft 2020-12，339 行）
│   └── VIDEO_DELIVERY.md        # 视频团队交付 Checklist（111 项 checkbox）
├── cocos-assets/                # Cocos 引擎源码（**SOURCE OF TRUTH**）
│   ├── tsconfig.json
│   ├── package.json
│   ├── scripts/
│   │   ├── GameApp.ts
│   │   ├── core/                # Engine, StateManager, ConfigLoader, AdLayer, types
│   │   ├── platforms/           # Wechat/Douyin/Kuaishou/Web + IPlatformAdapter
│   │   └── utils/               # Toast
│   └── README.md
├── web/                         # Web Demo（独立实现，**与 cocos-assets/ 平行**）
│   ├── index.html / styles.css / config.json
│   └── src/{core,adapters,ui,utils}/
└── (外部) ~/Documents/sygame-cocos/DemoProject/  # Cocos 实际打开的工程
    └── assets/scripts/          # 镜像自 cocos-assets/scripts/（含 .meta）
```

**关键事实**：
- 仓库根不在通常 git 工作目录，**路径含"Previously Relocated Items"** → 所有 git / tsc / ajv 命令必须用**绝对路径**。
- `cocos-assets/scripts/` 是**逻辑源码**，`DemoProject/assets/scripts/` 是 Cocos 编辑器实际加载的**镜像副本**（含 `.meta` UUID）。改源码需要两边同步。
- `web/` 是**独立 web 实现**，与 Cocos 引擎平行演化（不共享代码），仅共享 `docs/config.schema.json`。
- `.claude/` 目录只有 `settings.local.json`，**没有** `CLAUDE.md` / 项目级 skill —— 本文件是项目唯一的 AI 入口。

---

## 2. 源文件优先级（冲突时按这个顺序）

```
PRD.md  §十二 (JSON 配置结构定义)   ← 语义层
  ↓ 对齐
docs/config.schema.json            ← 类型层（Draft 2020-12）
  ↓ 对齐
cocos-assets/scripts/core/types.ts  ← 运行时类型
  ↓ 对齐
cocos-assets/scripts/core/{ConfigLoader,Engine,AdLayer,StateManager}.ts
  ↓ 对齐
DemoProject/assets/scripts/...      ← 镜像（手动同步）
  ↓ 平行
web/src/core/...                    ← 独立 JS 实现，参考 web/README.md
```

**改 schema / types / 签名语义时，要按 ①PRD §十二 → ②schema → ③types.ts → ④ConfigLoader.ts → ⑤DemoProject 镜像 的顺序同步。**

---

## 3. 关键约束（必须遵守的"宪法"）

| # | 约束 | 原因 |
| :--- | :--- | :--- |
| C1 | **引擎薄、视频厚**：不要在 Cocos 引擎里做实时 3D / 2D 渲染 | 架构哲学：复杂度推给 AI 视频生产管线 |
| C2 | **数据驱动**：新增 / 修改剧情分支优先改 `config.json`，不动代码 | 单人可执行的关键 |
| C3 | **跨平台差异**走 `platform_overrides` 配置，**不要写平台分支** | 微信 / 抖音 / 快手差异在配置层 |
| C4 | **视频必须托管阿里云 CDN**，禁止打包进小游戏主包（微信主包 ≤4MB） | 包体积硬限制 |
| C5 | **每视频文件必带 SHA-256 哈希**，配置必带 HMAC 签名 | 完整性 + 防篡改 |
| C6 | **新依赖 / 新平台 SDK** 需先在 PRD §六 / §十六 落字 | 文档先行 |
| C7 | **AI 生成内容**必须打 `ai_generated: true` 标记，遵守 PRD §七合规要求 | 法规（网信办 / 广电） |
| C8 | **不要新增后端架构** | 单人 + 无运维 |
| C9 | **不要修改 cocos-assets/ 之外**的 `DemoProject/library/`、`temp/`、`settings/` | Cocos 自动生成 |
| C10 | **不要 commit 视频二进制**（在 `.gitignore` 里，但 AI 复制时也别拖进包） | 仓库瘦身 |

---

## 4. 构建 & 验证命令

### 4.1 跑通 Web Demo（5 秒）

```bash
cd "/Users/Shared/Previously Relocated Items/Security/lihao app/app/sygame/web"
python3 -m http.server 8080
# 浏览器 http://localhost:8080
```

### 4.2 校验 config.json 格式

```bash
cd "/Users/Shared/Previously Relocated Items/Security/lihao app/app/sygame"
npx ajv validate -s docs/config.schema.json -d web/config.json --strict=false
```

> 仓库本身**没有** `package.json`（根目录），需要 `npx` 临时拉 ajv。也可 `npm i -g ajv-cli`。

### 4.3 TypeScript 类型检查（DemoProject + cocos-assets）

```bash
# DemoProject（推荐用 Cocos 自带 tsc，更准）
"/Applications/Cocos/Creator/3.8.8/CocosCreator.app/Contents/Resources/resources/3d/engine/node_modules/.bin/tsc" \
  --noEmit \
  -p "/Users/lihao/Documents/sygame-cocos/DemoProject/tsconfig.json"

# cocos-assets/ 源码（不依赖 Cocos d.ts）
npx -p typescript@5 tsc --noEmit \
  -p "/Users/Shared/Previously Relocated Items/Security/lihao app/app/sygame/cocos-assets/tsconfig.json"
```

### 4.4 Cocos 编辑器控制（已安装 `funplay-cocos-mcp`）

- 主机：`127.0.0.1:8765`
- 工具：`get_project_info` / `execute_javascript` / `open_scene` / `inspect_asset` / `run_script_diagnostics` / `get_scene_info` / `get_hierarchy`
- 场景保存：`execute_javascript` context=`editor` → `Editor.Message.request('scene', 'save-scene')`
- 复制场景文件用 `asset-db.copy-asset`（直接 `create-asset` 对 `cc.SceneAsset` 会超时）

---

## 5. TypeScript / Cocos 编译坑（踩过的）

| 问题 | 原因 | 解决 |
| :--- | :--- | :--- |
| `TS1205: Re-exporting a type when 'isolatedModules' is enabled requires using 'export type'` | Cocos `tsconfig.cocos.json` 强制 `isolatedModules: true` | 类型再导出用 `import type { X }` + `export type { X }`，**不要** `export { X }` |
| `TS2304: Cannot find name 'Set'` / `Array.includes` 报"Property 'includes' does not exist" | Cocos 默认 lib 不含 `dom`/`es2017` | tsconfig.json 加 `"lib": ["es2017", "dom"]`（DemoProject 已加） |
| Cocos 引擎 `.d.ts` 自带 ~90 个错误（`pal/audio`、isolatedModules+const enum、`GPU*` 类型缺失） | Cocos 3.8.8 上游 bug | **忽略**，不阻塞 build |
| `asset-db create-asset` 对 `cc.SceneAsset` 超时 | MCP 内部限制 | 改用 `asset-db copy-asset` 复制 `main.scene` 后再 `open-scene` |
| 在 `execute_javascript` 里跑 TypeScript 报错 | 上下文是 JS 引擎 | 跑 Cocos 编辑器侧代码用 `context: "editor"`，跑场景内用 `context: "scene"` |

---

## 6. JSON 配置 & 签名（PRD §十二）

```ts
// config.json 顶层（v2.1 顺序，缺一即拒）
{
  version: string,            // 远程配置版本，semver
  signature: string,          // HMAC-SHA256(videos+branches+endings, secret) 十六进制
  update_url?: string,        // 配置热更新 URL
  rollback_version?: string,  // 紧急回滚到旧版本
  min_app_version: string,    // 客户端最低版本（低于此拒绝拉取）

  videos: Video[],            // 所有视频节点（主线 / 结局 / 过渡）
  branches: Branch[],         // 分支节点（from_video + options）
  endings: Ending[],          // 结局（含隐藏）

  ad_config: AdConfig,        // 频次控制 + AB 测试
  platform_overrides: {        // 平台差异化（必填 wechat，可选 douyin/kuaishou）
    wechat: PlatformOverride,
    douyin?: PlatformOverride,
    kuaishou?: PlatformOverride,
  }
}
```

**单视频字段**（参考 `types.ts` 的 `Video`）：
- 必填：`id / title / url / version / duration / size_bytes / hash_sha256 / resolution / bitrate_kbps / keyframe_interval_seconds / frame_rate / ai_generated`
- 可选：`subtitles_url / thumbnail_url / ad_trigger_points`
- **v2.1 已删除**：`checksum`（改 `hash_sha256`）、`next_video`（videos 无后继字段，分支完全由 `branches` 表达）、`unlock_ad`（改 `Ending.ad_slot`）、`start_video`（无入口概念）

**签名语义**：`signature = HMAC-SHA256(secret, JSON.stringify({videos, branches, endings}))` —— **只签内容，不签 `signature` / `version` / `min_app_version` 这些元数据**。客户端验签后还需校验 `hash_sha256` 单视频文件。

**频次优先级**（PRD §十一）：`per_slot_interval_seconds` > `per_day_max` > `per_game_max` —— 三者触发任一即拒广告。

---

## 7. 跨平台代码组织

```
                    cocos-assets/scripts/    ← SOURCE
                            │
                            │ 手动同步（cp + .meta 由 Cocos 重生成）
                            ▼
              DemoProject/assets/scripts/    ← 运行时（被 Cocos 编辑器打开）
                            │
                            │ 独立实现（不复用 cocos 代码）
                            ▼
                  web/src/{core,adapters,ui}  ← Web Demo 平行实现
```

**同步步骤**（手工）：
```bash
SRC="/Users/Shared/Previously Relocated Items/Security/lihao app/app/sygame/cocos-assets/scripts"
DST="/Users/lihao/Documents/sygame-cocos/DemoProject/assets/scripts"
cp "$SRC/core/types.ts"      "$DST/core/types.ts"
cp "$SRC/core/ConfigLoader.ts" "$DST/core/ConfigLoader.ts"
# … 其他需要同步的文件
# 不要 cp .meta —— 让 Cocos 重新生成
```

> **未来改进**：用 `rsync --exclude='*.meta'` + pre-commit hook 自动化。

**新加平台 SDK**：
1. `cocos-assets/scripts/platforms/<Name>Platform.ts` 实现 `IPlatformAdapter`
2. `PlatformFactory.ts` 注册
3. `config.json` 的 `platform_overrides` 加该平台差异化字段
4. `web/src/adapters/` 加 Web 平行实现（如该平台支持 Web）

---

## 8. 常见任务 Recipe

### 8.1 加一条剧情视频

1. AI 视频工具生成 → FFmpeg 后处理（720p/1080p, 2000/4000kbps, GOP 1-2s, 24/25/30fps）
2. `sha256sum video.mp4` 算哈希
3. 上传阿里云 OSS → CDN（`docs/VIDEO_DELIVERY.md` 111 项 checklist）
4. `web/config.json` 的 `videos[]` 加条目
5. `npx ajv validate -s docs/config.schema.json -d web/config.json --strict=false`
6. 重新算 `signature`（HMAC 签 `{videos,branches,endings}`），写入顶层
7. 跑 Web Demo 验收

### 8.2 加一个分支

1. `branches[]` 加 `{id, from_video, trigger_time, auto_select_default_index, options: [{label, to_video}]}`
2. `auto_select_default_index: 0 | 1` —— 断网兜底选哪个 option
3. 校验 `from_video` 和每个 `to_video` 都存在于 `videos[]`（ConfigLoader 会做）
4. 校验后**无环**（ConfigLoader.detectCycles 走 DFS）

### 8.3 加一个隐藏结局

1. `endings[]` 加 `{id, is_hidden: true, ad_slot: 'unlock_hidden'}`
2. `ad_config.frequency_cap` 已经有 `per_day_max` 控制解锁次数
3. 引擎侧 `Engine.tryUnlockHidden(endingId)` 已经实现

### 8.4 改 Schema / types.ts

必须**按 §2 顺序**同步 5 处：PRD §十二 → schema → types.ts → ConfigLoader.ts → DemoProject 镜像。

---

## 9. 协作风格（与 `user_role.md` 对齐）

- **深度通读 + 找漏洞**是默认工作模式 —— 通读类任务返回**带严重度分类**的问题清单
- **修订类任务**返回**变更摘要表**（位置 + 改了什么 + 为什么）
- **法规 / 工具引用**要带具体名字和条款号（别用"等"）
- **不要每个子决定都打断**用户 —— 给出方向后你全权推进，最后汇报
- **状态及时更新** TaskCreate 进度
- **跨会话切换**工作流（PRD ↔ Cocos ↔ Web）需要明确"主线切换"信号

---

## 10. 路径陷阱（新人 / 新 AI 必看）

- **仓库根不在通常工作目录**：路径含 "Previously Relocated Items"（带空格），**所有命令用绝对路径或正确转义**
- 视频 / 截图 / 临时文件写到 `temp/mcp-captures/`，**不要污染**项目根
- `.DS_Store` 已 `gitignore`
- Cocos 的 `DemoProject/library/`、`temp/`、`settings/`、`extensions/` 都是**自动生成**，不要手动编辑
- 修改 `cocos-assets/` 的 `.ts` 文件，**别忘了同步到 `DemoProject/assets/scripts/`**

---

## 11. 已知问题 & 注意事项

| 编号 | 描述 | 状态 |
| :--- | :--- | :--- |
| K1 | `cocos-assets/` 与 `DemoProject/assets/scripts/` 是**手工同步**两份 | 待自动化（pre-commit hook） |
| K2 | Cocos 引擎 d.ts 自带 ~90 错误（`pal/audio`、const enum、GPU*） | Cocos 上游 bug，**忽略** |
| K3 | `Untitled.md` 残留文件已在 2026-06-13 删除 | 已修 |
| K4 | `web/` 与 `cocos-assets/` 业务逻辑**不复用** | 设计如此（Web 走 ES Module + DOM，Cocos 走 cc 引擎） |
| K5 | `ajv` 校验需要 `npx` 临时拉，**根目录无 `package.json`** | 待加 devDeps |
| K6 | 阿里云 CDN 配置文件（access key、bucket、加速域名）**不入仓** | 安全要求 |
| K7 | `PRD.md` 提到 LoRA 首次训练"0 角色需 5+ 天"——是项目关键路径（D14 主线交付） | 计划中 |

---

## 12. 记忆索引（auto-memory）

跨会话记忆在 `/Users/lihao/.claude/projects/-Users-Shared-Previously-Relocated-Items-Security-lihao-app-app-sygame/memory/`：

- `MEMORY.md` — 索引
- `project_sygame.md` — 项目核心定位、关键约束（"引擎薄/视频厚"哲学）
- `doc_structure.md` — 仓库布局 + 关键事实（路径陷阱、tsconfig 配置、引擎 d.ts 错误数）
- `user_role.md` — 用户协作偏好（深度通读、一次性修全部、法规带条款号）

新发现的事实 / 用户偏好 / 决策原因 → 写到对应 memory 文件并在 `MEMORY.md` 加索引行。

---

## 13. AI 启动清单（每次新会话先做这 5 件事）

1. `git -C "<repo>" log --oneline -5` —— 看最近提交，确认当前主线
2. `cat PRD.md | head -50` —— 重读"一、项目概述"和"三、技术架构"
3. 检查 `cocos-assets/scripts/core/types.ts` 与 `docs/config.schema.json` 是否一致（修改 schema 后没同步 types 是常见 bug）
4. 读 `memory/MEMORY.md` + 三个 memory 文件 —— 恢复上下文
5. 确认用户当前在 PRD 主线 / Cocos 工程 / Web Demo / 视频管线**哪一条**——别串线

---

_本文件最后更新：2026-06-14。Schema 演进、PR 调整、新坑发现时请同步更新对应章节。_
