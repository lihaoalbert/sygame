# SyGame Web Demo

跨平台互动影游框架的浏览器端 Demo。

## 定位

这个 Demo 是**架构原型**：用最少的代码证明 "AI 预渲染视频 + 轻量引擎 + 数据驱动配置" 这个模型在浏览器里能跑通。

- 所有剧情画面 = 离线生成的 `.mp4`（Demo 里是占位视频，生产时替换为 AI 视频）
- 引擎 = 一段 ES Module 代码，仅负责播放 / 分支 / 存档 / 广告
- 配置 = 一个 JSON 文件，新增分支不动代码

所有业务逻辑（核心引擎 / 分支 / 状态 / 广告）都用平台无关的 JavaScript 模块实现，便于在 Cocos Creator 中复用——结构与 `cocos-assets/scripts/core/` 一一对应。

## 快速运行

```bash
# 在项目根目录下
cd web
python3 -m http.server 8080
```

打开浏览器访问 <http://localhost:8080>。

> 注：必须通过 HTTP 访问（不能直接打开 `index.html`），因为 ES Modules 用了相对路径。

## 目录结构

```
web/
├── index.html              # 入口
├── styles.css              # 样式
├── config.json             # 游戏配置（剧情 / 分支 / 结局 / 广告）
└── src/
    ├── main.js             # 入口逻辑
    ├── core/
    │   ├── types.js        # 类型定义（JSDoc）
    │   ├── ConfigLoader.js # 配置加载 + 校验
    │   ├── Engine.js       # 主状态机
    │   ├── StateManager.js # 进度存档
    │   └── AdLayer.js      # 广告抽象层
    ├── adapters/           # 平台适配
    │   ├── WebStorage.js   # localStorage
    │   └── WebAd.js        # 模拟广告
    ├── ui/                 # 视图
    │   ├── StartView.js
    │   ├── VideoView.js
    │   └── EndingView.js
    └── utils/
        ├── dom.js
        └── toast.js
```

## 架构

- **业务逻辑层**（`core/`）：Engine / ConfigLoader / StateManager / AdLayer，无任何平台相关代码
- **平台适配层**（`adapters/`）：WebStorage / WebAd，Cocos Creator 端替换为 WechatStorage / WechatAd 等
- **UI 层**（`ui/`）：当前用原生 DOM 实现，Cocos Creator 端用 cc.Component + Prefab

## Demo 流程

1. 启动页 → 点击「开始游戏」
2. 播放 `ep01_intro`（30s），第 10 秒弹出分支选项
3. 选 A → 播放 `ep02a_truth` → 自动进入「好结局」
4. 选 B → 播放 `ep02b_escape` → 自动进入「坏结局」
5. 结局页可解锁隐藏结局（模拟激励视频）

## 配置示例

`config.json` 中 `ep01_intro` 之后的视频通过 `next_video` 字段自动串联，无需在分支里写死。`branches` 数组定义的是**带触发时机**的剧情分支。

## 调试

- 浏览器控制台：`window.__sygame` 暴露 Engine 实例
- 清除存档：浏览器 DevTools → Application → Local Storage → 删除 `sygame.state.v1`

## 后续工作

- [ ] 替换示例视频为真实游戏内容
- [ ] 对接阿里云 CDN 配置（含 HMAC 签名校验）
- [ ] 接入各平台官方广告 SDK
- [ ] iOS Safari 音频自动播放适配
