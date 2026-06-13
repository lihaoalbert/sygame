# 视频内容团队交付 Checklist（AI 视频生产版）

> 适用范围：跨平台 AI 互动影游《SyGame》全部剧情视频素材
> 版本：v2.1（AI 视频生产 + Checklist 重构版）
> 关联文档：[PRD.md §六 AI 视频生产管线](../PRD.md) / [§十三 视频制作与交付规范](../PRD.md) / [config.schema.json](./config.schema.json)

---

## 0. 交付批次信息（每次交付前必填）

| 项 | 内容 |
| :--- | :--- |
| 交付批次号 | `_（如：ep01_v001_2026-06-20）_` |
| 目标集数 / 剧情版本 | |
| 计划交付日期 | `_（YYYY-MM-DD）_` |
| 视频团队负责人 | |
| 软件团队对接人 | |
| 主要 AI 工具 | □ 可灵 □ Vidu □ Sora □ Runway □ Pika □ 其他：______ |
| 涉及主角色 | |
| 涉及结局 | |

---

## 1. 剧本与分镜阶段（T-30）

### 1.1 剧本
- [ ] 剧本定稿（终稿签字）
- [ ] 包含完整分支表（每个分支的入口视频 + 选项 + 出口视频）
- [ ] 包含广告触发点时间戳
- [ ] 包含结局列表（普通/隐藏）及解锁条件
- [ ] 包含 AI 合规自查（不涉及政治 / 暴力 / 低俗 / 未成年人不当内容）

### 1.2 分镜表
- [ ] 每个镜头 ID 唯一（命名 `ep{集数}_seq{编号}_{简述}`）
- [ ] 每镜头包含：时长、提示词、参考图、对应 AI 工具、运镜要求、音画同步说明
- [ ] 总镜头数与剧本分支数一致
- [ ] 已识别需要 LoRA 的主角色并标注

---

## 2. 角色一致性阶段（T-21）

### 2.1 主角色设计
- [ ] 每个主角色 3-5 张定妆参考图（多角度、多表情）
- [ ] 角色描述卡片：含 trigger word、关键特征、服饰规范
- [ ] 风格提示词模板与全剧统一

### 2.2 LoRA 训练（主角色 ≥ 3 个时必做）
- [ ] 数据集 ≥ 20 张 / 角色
- [ ] 打标完成（trigger word + 描述）
- [ ] 训练参数记录：rank / steps / lr / 训练时长
- [ ] 10-20 个测试镜头验证一致性（SSIM ≥ 0.85）
- [ ] LoRA 模型文件归档（.safetensors，命名 `{角色名}_lora_v{版本号}.safetensors`）
- [ ] 角色描述卡片同步给软件团队

---

## 3. 镜头生成阶段（T-14 → T-10）

### 3.1 单镜头生成
- [ ] 按分镜表逐镜头 AI 生成
- [ ] 每镜头平均生成 3-5 次，挑选最佳
- [ ] 失败镜头（> 5 次未达标）记录降级方案：□ 简化分镜 □ 换工具 □ 接受低质量
- [ ] 单镜头时长控制在 5-15 秒
- [ ] 输出格式：原始 AI 工具导出（无损优先）

### 3.2 拼接与配音
- [ ] 镜头拼接：硬切为主，避免花哨转场
- [ ] 配音：□ 真人 □ TTS（推荐真人）
- [ ] 字幕 SRT 文件：UTF-8 编码、分支选项 24px 字号
- [ ] 音画同步误差 ≤ 200ms
- [ ] 首尾各留 0.5s 静音缓冲

---

## 4. 转码阶段（T-7）

### 4.1 FFmpeg 转码（按规格选档）

**720p 标准**（微信小游戏默认）：
```bash
ffmpeg -i input.mov \
  -c:v libx264 -profile:v high -level 4.0 \
  -b:v 2M -minrate 2M -maxrate 2M -bufsize 4M \
  -x264-params "keyint=60:min-keyint=60:scenecut=0" \
  -r 30 \
  -c:a aac -b:a 128k -ac 2 -ar 44100 \
  -pix_fmt yuv420p \
  -movflags +faststart \
  -metadata ai_generated=true \
  -metadata ai_tool=<工具版本> \
  output_720p.mp4
```

**1080p 高清**（抖音/快手高配用户）：
```bash
ffmpeg -i input.mov \
  -c:v libx264 -profile:v high -level 4.1 \
  -b:v 4M -minrate 4M -maxrate 4M -bufsize 8M \
  -x264-params "keyint=60:min-keyint=60:scenecut=0" \
  -r 30 \
  -c:a aac -b:a 128k -ac 2 -ar 44100 \
  -pix_fmt yuv420p \
  -movflags +faststart \
  -metadata ai_generated=true \
  -metadata ai_tool=<工具版本> \
  output_1080p.mp4
```

### 4.2 转码参数自检（每条视频必过）
- [ ] 容器：MP4
- [ ] 视频编码：H.264 High Profile，level 4.0 (720p) / 4.1 (1080p)
- [ ] 音频编码：AAC-LC，立体声 128kbps 44.1kHz
- [ ] 帧率：30 fps
- [ ] 关键帧间隔：≤ 2 秒（用 `ffprobe -show_packets` 验证 `flags=K` 间隔）
- [ ] `-movflags +faststart` 已加
- [ ] `-metadata ai_generated=true` 已写
- [ ] `-metadata ai_tool=<工具版本>` 已写
- [ ] 文件大小 ≤ 200MB
- [ ] 时长 5-60 秒
- [ ] 单视频 SSIM ≥ 0.85（与角色设定图比对）

---

## 5. AI 标识嵌入（合规必过）

### 5.1 文件元数据
- [ ] `-metadata ai_generated=true`（FFmpeg 写入）
- [ ] `ffprobe output.mp4` 输出包含 `ai_generated=true`
- [ ] `-metadata ai_tool=<工具版本>` 记录追溯

### 5.2 视频内容水印
- [ ] 0-2 秒内右下角可见 AI 水印
- [ ] 字体清晰、AI 字样明显、不遮挡主体
- [ ] 水印持续可见至视频结束

### 5.3 剧情脚本声明
- [ ] 脚本头部声明"本剧由 AI 生成"
- [ ] 内容审核报告（政治/暴力/低俗/未成年人）已附

---

## 6. 单视频 QA（每条视频填写一份）

| 检查项 | 标准 | 通过 |
| :--- | :--- | :--- |
| 视频 ID | 符合命名规范 `ep{集数}_{标题}_v{版本号}.mp4` | □ |
| 文件格式 | MP4 (H.264 + AAC) | □ |
| 时长 | 5-60 秒 | `_s_` |
| 文件大小 | ≤ 200MB | `_MB_` |
| 分辨率 | 720p / 1080p | □ |
| 码率 | 720p 2Mbps / 1080p 4Mbps | □ |
| 关键帧间隔 | ≤ 2s | □ |
| 帧率 | 30fps | □ |
| `-movflags +faststart` | 已加 | □ |
| 元数据 `ai_generated=true` | 已写 | □ |
| 元数据 `ai_tool` | 已写 | □ |
| 视频水印 | 0-2s 内右下角可见 AI 标识 | □ |
| 人物面部一致 | SSIM ≥ 0.85 | □ |
| 服饰一致 | 颜色/款式/配饰 | □ |
| 运镜连贯 | 无突然跳切、推拉顺畅 | □ |
| 音画同步 | 误差 ≤ 200ms | □ |
| 无明显 AI 痕迹 | 手部/牙齿/衣物无变形 | □ |
| 字幕与音频同步 | 误差 ≤ 200ms | □ |
| 字幕编码 | UTF-8 SRT 格式 | □ |
| 缩略图 | 1080×608 JPG/PNG ≤ 300KB | □ |
| 缩略图无违规 | 不含违规内容 | □ |
| 分支时间戳与 config.json 一致 | | □ |

**该视频验收结果**：□ 通过  □ 打回（原因：_____________）

---

## 7. 上传 CDN（T-7 → T-3）

### 7.1 上传 OSS
- [ ] 使用 `ossutil cp` 上传（断点续传）
- [ ] 目录分类：主线 → `videos/ep{集数}/`、结局 → `videos/endings/`、字幕 → `subtitles/`、缩略图 → `thumbs/`
- [ ] 上传命令示例：
  ```bash
  ossutil cp ep01_intro_v001.mp4 \
    oss://sygame-prod/videos/ep01/ \
    --meta x-oss-server-side-encryption:AES256
  ```
- [ ] 验证：OSS 控制台可看到文件、文件大小一致、SHA-256 一致
- [ ] 生成 `videos/manifest.json`（自动汇总所有视频的元数据）

### 7.2 CDN 预热
- [ ] 执行刷新预热：
  ```bash
  aliyun cdn RefreshObjectCaches \
    --ObjectPath https://cdn.your-domain.com/videos/ep01/ep01_intro_v001.mp4 \
    --ObjectType File
  ```
- [ ] 验证 CDN 命中：`curl -I <url>` 检查 `X-Cache: HIT`
- [ ] 多地区拨测：阿里云拨测工具 / 17ce / boce 三网各节点 TTFB ≤ 200ms
- [ ] 首帧加载时间 ≤ 1.5s（用真实设备在 4G 网络下测试）

### 7.3 写入 config.json（与软件团队协作）
- [ ] 每条视频的 hash_sha256 与 OSS 上一致
- [ ] 分支 `trigger_time` 与视频内容时间戳一致
- [ ] 结局 `ad_slot` 与 platform_overrides 的广告位 ID 对应
- [ ] 用 `docs/config.schema.json` 校验通过：
  ```bash
  ajv validate -s docs/config.schema.json -d config.json --strict=false
  ```

---

## 8. 交付包总览（视频团队 → 软件团队）

### 8.1 视频素材
- [ ] 主线视频：`ep{集数}_{标题}_v{版本号}.mp4` × `_N_` 段
- [ ] 普通结局：`ep99_ending_{名称}_v{版本号}.mp4` × `_N_` 个
- [ ] 隐藏结局：`ep99_ending_hidden_{名称}_v{版本号}.mp4` × `_N_` 个
- [ ] 过渡镜头：`ep{集数}_transition_{标签}_v{版本号}.mp4` × `_N_` 段

### 8.2 文档
- [ ] 分镜表（Excel / Markdown）
- [ ] 剧情脚本（PDF / Markdown）
- [ ] AI 内容声明（签字版）
- [ ] 内容审核报告
- [ ] 角色描述卡片

### 8.3 媒体资源
- [ ] 缩略图：每条视频 1 张，1080×608 JPG/PNG ≤ 300KB
- [ ] 字幕文件：SRT UTF-8

### 8.4 角色档案
- [ ] 角色设定图：每个主角色 3-5 张
- [ ] 角色 LoRA 模型文件：.safetensors
- [ ] 角色描述卡片

### 8.5 通知
- [ ] 飞书 / 企业微信群发送交付清单
- [ ] 邮件抄送：软件 PM / 阿里云 OSS 负责人 / 法务合规接口人
- [ ] 在项目看板更新进度

---

## 9. 48 小时验收（软件团队）

软件团队收到交付后 48 小时内完成验收。任一失败即打回。

- [ ] 所有文件通过 §6 单视频 QA 全部检查项
- [ ] config.json 通过 `config.schema.json` 校验
- [ ] 视频可在 Web Demo / Cocos Preview 中正常播放
- [ ] 边下边播无花屏 / 卡顿 / 音画不同步
- [ ] 分支触发点跳转准确
- [ ] AI 内容标识双重嵌入完整
- [ ] 缩略图清晰、不含违规内容
- [ ] 内容审核报告无遗漏项

**软件团队签字**：_____________  **日期**：__________

---

## 10. 紧急更新与回滚

### 10.1 AI 视频内容问题
- [ ] 视频团队通知软件团队，立即下架
- [ ] 软件团队在 CDN 后台屏蔽该 URL（5 分钟内生效）
- [ ] 修改 config.json 指向备用版本
- [ ] 24 小时内用 LoRA + 提示词重新生成（通常 1-2 天交付新版本）
- [ ] 紧急回滚决策：□ 重做 □ 用旧版 □ 临时替换文案

### 10.2 配置回滚
- [ ] config.json 保留当前版本 + 上一稳定版
- [ ] 软件团队可秒级切换（修改 update_url 或 rollback_version 字段）
- [ ] 视频团队无需参与

---

## 11. 交付后归档

- [ ] 原始 AI 生成文件（.mov / 原始格式）归档到 OSS `archive/raw/{批次号}/`
- [ ] 中间产物（拼接脚本、字幕 SRT、角色 LoRA）归档到 OSS `archive/work/{批次号}/`
- [ ] 最终 MP4 + 配置文件归档到 OSS `archive/final/{批次号}/`
- [ ] 归档清单写入 `archive/manifest.json`

---

## 12. 常见问题 FAQ（快速排查）

### Q1：AI 镜头长度不够（要 30s 但 AI 只出 10s）？
- 方案 A：分 2-3 个 10s 镜头拼接
- 方案 B：用 Vidu 长镜头模式
- 方案 C：后期用剪辑过渡（淡入淡出 / 镜头遮挡转场）

### Q2：人物"变脸"严重？
- [ ] 检查 LoRA 触发词是否使用
- [ ] 提高参考图权重（在可灵里调高"角色相似度"）
- [ ] 拆解为更短镜头（每镜头只 1-2 个动作）
- [ ] 接受"略低但稳定"的质量

### Q3：成本超预算？
- [ ] 主线优先：只做主线剧情，隐藏结局延后
- [ ] 降低分辨率：先用 720p 跑通流程
- [ ] 减少分支：单剧情只做 2 个分支
- [ ] 用更便宜的提示词工程：避免复杂的运镜描述

### Q4：AI 工具突然升级/故障？
- [ ] 主用 1 个工具（可灵），备选 1 个（Vidu）
- [ ] 跑通两个工具的提示词模板，主用故障时秒切
- [ ] 切工具后必须重做 §6 单视频 QA

### Q5：配音和口型对不上？
- 方案 A（推荐）：先录配音 → 根据配音节奏切镜头
- 方案 B：先生成 AI 视频 → 根据视频节奏配 TTS

### Q6：特殊表情/动作 AI 表现不好？
- [ ] 复杂动作拆解为多个简单镜头
- [ ] 表情用"特写镜头 + 旁白"替代
- [ ] 剧本设计时主动规避 AI 能力边界

---

## 13. 工具与环境

- 剪辑：剪映 / Premiere Pro / Final Cut Pro / DaVinci Resolve
- 转码：FFmpeg（命令行）
- OSS 上传：[ossutil](https://help.aliyun.com/document_detail/120075.html)
- CDN 预热：[OpenAPI](https://help.aliyun.com/document_detail/130164.html)
- Schema 校验：[ajv-cli](https://github.com/ajv-validator/ajv-cli)
- 内部传输：飞书 / 企业微信，超过 100MB 用 OSS 临时链接

---

> **本 Checklist 是视频团队交付的"执行手册"，配合 PRD v2.1 §六 / §十三使用。**
> 每批次交付前复制本文档 → 填 §0 批次信息 → 按 §1-§8 逐项打勾 → §9 软件团队验收 → §11 归档。
