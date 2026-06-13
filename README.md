# sygame

跨平台互动影游框架（微信 / 抖音 / 快手小游戏）。

## 架构定位

```
┌──────────────────────────────────────────────────────┐
│                   玩家交互层（轻量）                   │
│   Cocos Creator 3.8：UI / 分支 / 存档 / 广告 / 状态机   │
│   ───────────  整个引擎只做这一件事  ───────────       │
└────────────────────┬─────────────────────────────────┘
                     │ JSON 配置驱动
                     ▼
┌──────────────────────────────────────────────────────┐
│              视频素材层（AI 离线生产）                  │
│  可灵 / Vidu / Sora / Runway + LoRA + FFmpeg 后处理    │
│  ──  美术质量决定上限，引擎不参与画面生产  ──          │
└──────────────────────────────────────────────────────┘
```

- **画面 = AI 预渲染视频**：所有剧情画面在引擎外用 AI 视频工具离线生成，不在引擎内做实时 3D / 2D 渲染。
- **交互 = Cocos Creator**：承担 UI、分支选择、存档、广告、平台 SDK 适配；本身不渲染剧情画面。
- **数据驱动**：剧情分支、结局、广告触发点全部由 `config.json` 描述，新增/修改分支无需改代码。
- **单人可执行**：AI 视频制作 + 软件开发两人即可推动从剧本到上线的全过程。

## 项目结构

```
sygame/
├── PRD.md                     # 产品需求文档 v2.0
├── README.md                  # 本文件
├── .gitignore
├── web/                       # Web Demo（可立即在浏览器运行）
│   ├── README.md
│   ├── index.html
│   ├── styles.css
│   ├── config.json
│   └── src/
│       ├── main.js
│       ├── core/              # 业务逻辑（与平台无关）
│       ├── adapters/          # Web 平台适配
│       ├── ui/                # 视图
│       └── utils/
├── cocos-assets/              # Cocos Creator 3.8 工程脚手架
│   ├── README.md
│   ├── tsconfig.json
│   ├── package.json
│   └── scripts/
│       ├── GameApp.ts         # 主入口
│       ├── core/              # 业务逻辑
│       ├── platforms/         # 多平台适配层
│       └── utils/
└── docs/
    └── VIDEO_DELIVERY.md      # 视频团队交付规范
```

## 快速开始

### Web Demo（5 秒跑起来）

```bash
cd web
python3 -m http.server 8080
# 浏览器访问 http://localhost:8080
```

### Cocos Creator 工程

详见 [cocos-assets/README.md](./cocos-assets/README.md)

### 视频团队交付规范

详见 [docs/VIDEO_DELIVERY.md](./docs/VIDEO_DELIVERY.md)

## 技术栈

- **视频生产**：可灵 / Vidu / Sora / Runway + LoRA + FFmpeg（离线管线，详见 [docs/VIDEO_DELIVERY.md](./docs/VIDEO_DELIVERY.md)）
- **引擎**：Cocos Creator 3.8（仅作为视频播放器 + UI / 分支 / 存档 / 广告容器）
- **语言**：TypeScript / JavaScript (ES Modules)
- **CDN**：阿里云 CDN（自有加速域名 + OSS 源站）
- **后端**：无后端架构（配置以 JSON 形式托管在 CDN）

## 平台支持

| 平台 | 主包 | 分包 | 状态 |
| :--- | :--- | :--- | :--- |
| 微信小游戏 | ≤4MB | ≤30MB | 开发中 |
| 抖音小游戏 | ≤4MB | ≤8MB | 预留 |
| 快手小游戏 | ≤6MB | ≤30MB | 预留 |

## 开发环境

- Cocos Creator 3.8+
- Node.js 18+
- TypeScript 5+
- Python 3（仅用于本地预览）

## 关键文档

- [PRD v2.0](./PRD.md) - 产品需求文档
- [视频交付规范](./docs/VIDEO_DELIVERY.md) - 视频团队交付清单与流程
- [Cocos Creator 集成指南](./cocos-assets/README.md) - 脚手架使用说明

## 协作

- 视频素材交付规范见 `docs/VIDEO_DELIVERY.md`
- 异常处理与降级见 PRD 第六章
- AI 合规要求见 PRD 第七章
