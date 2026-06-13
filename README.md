# sygame

跨平台互动影游框架（微信 / 抖音 / 快手小游戏）。

## 项目概述

支持视频播放、分支选择、进度保存、广告变现。详细需求见 [PRD.md](./PRD.md)。

## 技术栈

- **引擎**：Cocos Creator 3.8
- **语言**：TypeScript
- **CDN**：阿里云 CDN（自有加速域名 + OSS 源站）
- **后端**：无后端架构（配置以 JSON 形式托管在 CDN）

## 平台支持

| 平台 | 主包 | 分包 | 状态 |
| :--- | :--- | :--- | :--- |
| 微信小游戏 | ≤4MB | ≤30MB | 开发中 |
| 抖音小游戏 | ≤4MB | ≤8MB | 预留 |
| 快手小游戏 | ≤6MB | ≤30MB | 预留 |

## 目录结构

```
sygame/
├── PRD.md              # 产品需求文档
├── README.md
├── assets/             # Cocos Creator 资源（待创建）
├── scripts/            # TypeScript 业务逻辑（待创建）
├── settings/           # 工程配置（待创建）
└── package.json        # 工程依赖（待创建）
```

## 开发环境

- Cocos Creator 3.8+
- Node.js 18+
- TypeScript 5+

## 关键文档

- [PRD v2.0](./PRD.md) - 产品需求文档

## 协作

- 视频素材交付规范见 PRD 第十二章
- 异常处理与降级见 PRD 第六章
- AI 合规要求见 PRD 第七章
