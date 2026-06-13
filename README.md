# sygame

跨平台互动影游框架（微信 / 抖音 / 快手小游戏）。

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

- **引擎**：Cocos Creator 3.8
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
