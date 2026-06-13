# SyGame Cocos Creator 脚手架

跨平台互动影游框架的 Cocos Creator 3.8 集成。

## 引擎在这里只做什么

> **本工程不进行任何剧情画面的渲染。**

- ✅ 视频播放（`cc.VideoPlayer`，对接 AI 预渲染好的 `.mp4`）
- ✅ UI 交互（开始页 / 分支浮层 / 结局页）
- ✅ 状态机（`Engine`）：推进剧情、触发分支、保存进度
- ✅ 平台 SDK 适配（微信 / 抖音 / 快手 存储 + 广告 + 分享）
- ❌ **不**做实时 3D / 2D 渲染
- ❌ **不**做物理 / 碰撞 / 动画系统
- ❌ **不**做粒子 / 后处理

美术质量由 AI 视频离线生产决定（见 [`../docs/VIDEO_DELIVERY.md`](../docs/VIDEO_DELIVERY.md)），引擎只负责把这些视频按剧本编排、跟玩家交互。

## 目录结构

```
cocos-assets/
├── README.md                 # 本文件
├── tsconfig.json              # TypeScript 编译配置
├── package.json               # 工程依赖
└── scripts/                   # TypeScript 业务代码（拷贝到 assets/scripts/）
    ├── GameApp.ts             # 主入口
    ├── core/                  # 业务逻辑（与平台无关）
    │   ├── types.ts
    │   ├── Engine.ts
    │   ├── ConfigLoader.ts
    │   ├── StateManager.ts
    │   └── AdLayer.ts
    ├── platforms/             # 平台适配层
    │   ├── IPlatformAdapter.ts
    │   ├── WechatPlatform.ts
    │   ├── DouyinPlatform.ts
    │   ├── KuaishouPlatform.ts
    │   ├── WebPlatform.ts
    │   └── PlatformFactory.ts
    └── utils/
        └── Toast.ts
```

## 集成步骤

### 1. 创建 Cocos Creator 工程

1. 打开 Cocos Dashboard（v3.8+）
2. 新建空白工程，引擎选 **3.8.x**
3. 命名：`sygame`
4. 创建完成后，将本目录的 `scripts/` 文件夹拷贝到工程的 `assets/scripts/`

### 2. 配置文件

将 `web/config.json` 拷贝到工程的 `assets/resources/config.json`，确保 Cocos Creator 能加载到。

> 注：生产环境应从阿里云 CDN 加载，资源可放任意目录。

### 3. 创建场景

在 Cocos Creator 中手动创建 3 个场景：

- `StartScene.scene`：含 Start 按钮、Logo、AI 标识
- `VideoScene.scene`：含 VideoPlayer 组件、分支选择浮层
- `EndingScene.scene`：含结局展示、重新开始按钮

将对应的 `scripts/...Scene.ts` 拖到场景根节点上。

### 4. 在 GameApp 中配置

打开 `scripts/GameApp.ts`：

```typescript
import { Engine } from './core/Engine';
import { PlatformFactory } from './platforms/PlatformFactory';
import { config } from './config';

// 在 start() 中：
const platform = PlatformFactory.create(); // 自动检测当前平台
const engine = new Engine({
  config,
  platform,
});
engine.start();
```

### 5. 多平台构建

Cocos Dashboard → 构建 → 选择目标平台（微信小游戏 / 抖音小游戏 / 快手小游戏）。

各平台编译产物不同，业务代码共享。

## 架构图

```
┌─────────────────────────────────────────┐
│         GameApp.ts (入口)               │
└──────────────┬──────────────────────────┘
               │
       ┌───────▼────────┐
       │     Engine     │  ← 业务逻辑
       │ (state machine)│
       └───────┬────────┘
               │
    ┌──────────┼──────────┐
    │          │          │
┌───▼──┐  ┌────▼────┐  ┌──▼───┐
│Config│  │  State  │  │  Ad  │
│Loader│  │ Manager │  │Layer │
└──────┘  └─────────┘  └──────┘
               │
       ┌───────▼────────┐
       │PlatformFactory │
       └───────┬────────┘
               │
    ┌──────────┼──────────┬──────────┐
    │          │          │          │
┌───▼───┐  ┌───▼───┐  ┌───▼───┐  ┌───▼───┐
│Wechat │  │Douyin │  │Kuaishou│  │  Web  │
│Adapter│  │Adapter│  │Adapter │  │Adapter│
└───────┘  └───────┘  └────────┘  └───────┘
   wx.*       tt.*        ks.*       localStorage
```

## 核心模块

### `core/Engine.ts`

主状态机：`IDLE → PLAYING → BRANCH → ENDING → IDLE`

### `core/ConfigLoader.ts`

加载游戏配置（含 HMAC 签名校验），构建视频 / 分支 / 结局索引，检测分支环路。

### `core/StateManager.ts`

游戏进度管理（当前视频、分支历史、已解锁结局）。通过平台适配层持久化。

### `core/AdLayer.ts`

广告抽象层，统一 `showAd(slotId)` 接口，内置频次控制（60s 间隔、单局 5 次、单日 20 次）。

### `platforms/`

各平台 SDK 适配：
- 存储：localStorage / wx.setStorageSync / tt.setStorageSync
- 广告：激励视频
- 分享：平台原生分享
- 错误上报：上报到平台监控

## 平台差异处理

| 能力 | 微信 | 抖音 | 快手 | Web（调试） |
| :--- | :--- | :--- | :--- | :--- |
| 存储 | `wx.setStorageSync` | `tt.setStorageSync` | `ks.setStorageSync` | `localStorage` |
| 激励视频广告 | `wx.createBannerAd` 等 | `tt.createRewardedVideoAd` | `ks.createRewardedVideoAd` | 模拟 |
| 分享 | `wx.shareAppMessage` | `tt.shareAppMessage` | `ks.share` | `navigator.share` |
| 系统信息 | `wx.getSystemInfoSync` | `tt.getSystemInfoSync` | `ks.getSystemInfoSync` | `navigator.userAgent` |
| 视频组件 | `cc.VideoPlayer` | `cc.VideoPlayer` | `cc.VideoPlayer` | `<video>` |

## 调试

### Web 调试

Cocos Creator 编辑器右上角 → 预览 → 浏览器。Web 平台使用 `WebPlatform` 适配。

### 真机调试

1. 构建目标平台
2. 平台开发者工具导入构建产物
3. 真机扫码预览

## 视频接入

将阿里云 CDN 上的视频 URL 写入 `config.json`：

```json
{
  "videos": [
    {
      "id": "ep01_intro",
      "url": "https://cdn.your-domain.com/videos/ep01_intro_v001.mp4"
    }
  ]
}
```

视频制作与交付规范参见 [../docs/VIDEO_DELIVERY.md](../docs/VIDEO_DELIVERY.md)。

## 后续工作

- [ ] 接入 Bugly / 听云崩溃监控
- [ ] 接入各平台内容安全接口
- [ ] 接入防沉迷系统
- [ ] 实现 AI 内容标识水印
- [ ] 性能调优（启动时间、内存、CDN 加载）
