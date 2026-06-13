# 视频内容团队交付规范

> 适用范围：跨平台互动影游《SyGame》全剧情视频素材
> 版本：v1.0
> 关联文档：[PRD.md §十二 视频制作与交付规范](../PRD.md)

---

## 一、交付物清单

每次剧情/版本更新，视频团队需交付以下内容，**缺一项视为未完成交付**。

### 1.1 视频素材（必备）

| 类型 | 命名示例 | 数量参考 |
| :--- | :--- | :--- |
| 主线视频 | `ep{集数}_{标题}_v{版本号}.mp4` | 第一期 8-12 段 |
| 普通结局 | `ep99_ending_{名称}_v{版本号}.mp4` | 2-3 个 |
| 隐藏结局 | `ep99_ending_hidden_{名称}_v{版本号}.mp4` | 1-2 个 |
| 重玩分支过渡（可选） | `ep{集数}_transition_{标签}_v{版本号}.mp4` | 按剧情需要 |

> 所有视频必须为 **MP4 格式（H.264 视频 + AAC 音频）**，封装在 `.mp4` 单文件内。

### 1.2 元数据与文档（必备）

- **视频清单表**（Excel / Markdown）：每条视频的 ID、标题、时长、分辨率、码率、文件大小、剧情简介、AI 生成声明
- **剧情脚本**（PDF / Markdown）：含分支表、对话字幕、广告触发点时间戳
- **AI 生成内容声明**：每条视频单独签署，证明该视频由 AI 生成且不侵犯第三方权益
- **内容审核报告**：内部 AI 内容安全审核结果截图（覆盖政治敏感、暴力、血腥、低俗、未成年人保护等）

### 1.3 媒体资源（必备）

- **缩略图**：每条视频 1 张，1080×608（16:9），JPG/PNG，≤300KB
- **字幕文件**（如有）：SRT 格式，UTF-8 编码，与视频同目录命名

### 1.4 版权与合规（必备）

- 音乐 / 音效商用授权文件
- 字体商用授权文件
- AI 生成工具的使用声明（如使用 Sora / Runway / Pika 等）
- 涉及真人形象的肖像权声明

---

## 二、技术规格

### 2.1 编码与封装

| 项目 | 规格 |
| :--- | :--- |
| 容器 | MP4 |
| 视频编码 | H.264（High Profile，level 4.0 或 4.1） |
| 音频编码 | AAC-LC，立体声 |
| 帧率 | 30 fps（25 fps 也可，需统一） |
| 关键帧间隔 | 2 秒（必须，否则影响 CDN 分片） |
| 颜色空间 | Rec. 709 |
| 音频采样率 | 44.1 kHz |
| 音频码率 | 128 kbps CBR |

### 2.2 分辨率与码率

| 档位 | 分辨率 | 视频码率 | 音频码率 | 适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| 标准 720p | 1280×720 | 2 Mbps CBR | 128 kbps | 默认（90% 用户） |
| 高清 1080p | 1920×1080 | 4 Mbps CBR | 128 kbps | 高配设备用户 |

> **微信小游戏首推 720p**，因小游戏环境对 1080p 解码性能压力较大。

### 2.3 单文件限制

- **单文件大小**：≤ 200 MB（CDN 分发与边下边播效率）
- **单视频时长**：建议 15-90 秒，**最长不超过 180 秒**
- **首帧加载**：首帧需在 1.5 秒内可见（前置封面图 + 预加载策略）

### 2.4 文件命名规范

```
ep{集数}_{标题}_v{版本号}.mp4

示例：
  ep01_mystery_call_v001.mp4
  ep02_truth_path_v001.mp4
  ep99_ending_good_v001.mp4
  ep99_ending_hidden_secret_v001.mp4
```

- 集数为两位数字（`01`、`02`、`99`）
- 标题使用小写英文 + 下划线，避免中文文件名在不同系统下的乱码
- 版本号三位数字，从 `v001` 开始，每次更新递增

---

## 三、剧情结构与配置对齐

### 3.1 分支结构

视频团队在设计剧情时需在脚本中标注：

```
[视频 ID] ep01_intro
[时长] 30s
[分支触发点] 00:10
  选项 A: "接听电话" → ep02a_truth
  选项 B: "挂断电话" → ep02b_escape
[广告触发点] 00:25（可选）
[AI 标识] 是
```

软件团队据此在 `config.json` 中建立映射：

```json
{
  "id": "branch_01",
  "from_video": "ep01_intro",
  "trigger_time": 10,
  "options": [
    { "label": "接听电话", "to_video": "ep02a_truth" },
    { "label": "挂断电话", "to_video": "ep02b_escape" }
  ]
}
```

### 3.2 AI 标识要求

依据《人工智能生成合成内容标识办法》，每条 AI 生成视频需满足：

- **文件元数据**：MP4 文件 `udta` 或 `meta` 字段写入 `ai_generated=true`
- **视频内容**：在 0-2 秒内的可视区域出现 AI 标识（推荐右下角水印）
- **剧情脚本**：在剧本头部声明"本剧由 AI 生成"

### 3.3 字幕与对话

- 字幕在 00:02-00:05 内出现，避免遮挡关键剧情
- 对话时长与分支选择时长匹配：分支触发点前需有 2-3 秒缓冲让用户看清选项
- 涉及重大剧情反转时，**强制要求**配音或字幕强调

---

## 四、交付流程

### 4.1 时间节点

| 节点 | 时间 | 交付内容 |
| :--- | :--- | :--- |
| T-21 | 提交审核前 21 天 | 主线视频初版 |
| T-14 | 提交审核前 14 天 | 全部视频定稿 |
| T-10 | 提交审核前 10 天 | 元数据 / 剧情脚本 / 审核报告 |
| T-7  | 提交审核前 7 天  | 视频全部上传 OSS + CDN 配置完成 |
| T-3  | 提交审核前 3 天  | 联调测试通过 |
| T-0  | 提交审核当天 | 软件版本封板 |

### 4.2 交付步骤

1. **视频转码**：按 §2 规格转码，使用 HandBrake / FFmpeg
2. **元数据嵌入**：用 FFmpeg 写入 `ai_generated` 标记

   ```bash
   ffmpeg -i input.mp4 -metadata ai_generated=true -c copy output.mp4
   ```

3. **上传到阿里云 OSS**：
   - 推荐使用 `ossutil` 命令行工具，避免 Web 端大文件上传中断
   - 目录结构：`oss://sygame-prod/videos/{视频 ID}/{文件名}.mp4`
   - 开启服务端加密

4. **CDN 预热**：上传完成后调用阿里云 CDN `RefreshAndPrefetch` 接口预热关键资源

5. **通知软件团队**：在飞书 / 企业微信群发送交付清单，含：
   - 视频清单表
   - 配置文件（`config.json`）草稿
   - CDN URL 列表

6. **联调测试**：软件团队接入后，48 小时内完成首轮播放测试，反馈问题

### 4.3 验收标准

软件团队会在 48 小时内完成以下验收，任一失败即打回：

- [ ] 文件格式 MP4（H.264 + AAC）符合规格
- [ ] 关键帧间隔 ≤ 2 秒
- [ ] 时长在 15-180 秒之间
- [ ] 单文件 ≤ 200MB
- [ ] 视频可正常边下边播，无花屏、卡顿、音画不同步
- [ ] 分支触发点时间戳与 config.json 一致
- [ ] AI 内容标识在 0-2 秒内可见
- [ ] 字幕与音频同步（误差 ≤ 200ms）
- [ ] 缩略图清晰、不含违规内容

---

## 五、上传与工具

### 5.1 推荐工具

- **转码**：HandBrake（图形化）/ FFmpeg（命令行）
- **元数据写入**：FFmpeg
- **OSS 上传**：[ossutil](https://help.aliyun.com/document_detail/120075.html)
- **CDN 预热**：[OpenAPI](https://help.aliyun.com/document_detail/130164.html) 或阿里云控制台
- **内部传输**：企业微信 / 飞书，超过 100MB 视频需用 OSS 临时链接

### 5.2 ossutil 上传示例

```bash
# 配置 ossutil（一次性）
ossutil config -e oss-cn-hangzhou.aliyuncs.com -k AccessKeyId -l AccessKeySecret

# 上传单个视频
ossutil cp ep01_mystery_call_v001.mp4 \
  oss://sygame-prod/videos/ep01_intro/ \
  --meta x-oss-server-side-encryption:AES256

# 批量上传
ossutil cp ./videos/ oss://sygame-prod/videos/ -r --meta x-oss-server-side-encryption:AES256

# CDN 预热
aliyun cdn RefreshObjectCaches --ObjectPath https://cdn.your-domain.com/videos/ep01_intro/ep01_mystery_call_v001.mp4 --ObjectType File
```

### 5.3 CDN 域名约定

- **禁止使用** 第三方短链接服务（如 `shturl.cc`）作为 CDN 域名，存在安全与稳定性风险
- 使用自有备案域名：`cdn.your-domain.com`
- 视频访问 URL 格式：`https://cdn.your-domain.com/videos/{视频ID}/{文件名}.mp4`
- 所有 URL 强制 HTTPS

---

## 六、紧急更新与回滚

### 6.1 视频内容问题（违规/错误）

1. 视频团队通知软件团队，立即下架
2. 软件团队在 CDN 后台屏蔽该 URL（5 分钟内生效）
3. 配置 `config.json` 中将该视频标记为 `disabled=true` 或指向备用版本
4. 24 小时内提供修复版，重新走 §4.2 流程

### 6.2 配置回滚

- `config.json` 保留两个版本：当前版本 + 上一稳定版
- 软件团队可秒级切换到上一版本
- 视频团队无需参与，纯配置操作

---

## 七、协作与沟通

### 7.1 日常同步

- 每天晚上 20:00 站会（15 分钟），视频团队 + 软件团队
- 飞书 / 企业微信群：所有交付物在此通知
- 共享文档：维护视频清单、剧情脚本、待办事项

### 7.2 关键节点

| 节点 | 动作 | 双方责任人 |
| :--- | :--- | :--- |
| T-30 | 剧情定稿会 | 视频团队负责人 + 软件团队 PM |
| T-21 | 主线视频初版评审 | 视频团队 + 软件团队 |
| T-14 | 全剧情评审 | 视频团队负责人 + 软件团队 + 内容审核 |
| T-7  | CDN 配置 + 联调 | 软件团队 |
| T-3  | 内部封板 | 全员 |

### 7.3 联系人

| 角色 | 责任人 | 联系方式 |
| :--- | :--- | :--- |
| 视频团队 PM | _（待填）_ | _（待填）_ |
| 软件团队 PM | _（待填）_ | _（待填）_ |
| 阿里云 OSS/CDN 负责人 | _（待填）_ | _（待填）_ |
| 法务合规接口人 | _（待填）_ | _（待填）_ |

---

## 八、附件

### 8.1 视频清单表模板

| 视频 ID | 标题 | 时长 | 分辨率 | 码率 | 文件大小 | CDN URL | AI 标识 | 状态 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| ep01_intro | 神秘来电 | 30s | 1280×720 | 2Mbps | 7.5MB | `https://cdn...` | 是 | 待审核 |
| ep02a_truth | 真相之路 | 15s | 1280×720 | 2Mbps | 3.7MB | `https://cdn...` | 是 | 待审核 |
| ... | | | | | | | | |

### 8.2 FFmpeg 转码命令模板

```bash
# 720p 转码
ffmpeg -i input.mov \
  -c:v libx264 -profile:v high -level 4.0 \
  -b:v 2M -minrate 2M -maxrate 2M -bufsize 4M \
  -x264-params "keyint=60:min-keyint=60:scenecut=0" \
  -r 30 \
  -c:a aac -b:a 128k -ac 2 -ar 44100 \
  -pix_fmt yuv420p \
  -movflags +faststart \
  -metadata ai_generated=true \
  output.mp4

# 1080p 转码
ffmpeg -i input.mov \
  -c:v libx264 -profile:v high -level 4.1 \
  -b:v 4M -minrate 4M -maxrate 4M -bufsize 8M \
  -x264-params "keyint=60:min-keyint=60:scenecut=0" \
  -r 30 \
  -c:a aac -b:a 128k -ac 2 -ar 44100 \
  -pix_fmt yuv420p \
  -movflags +faststart \
  -metadata ai_generated=true \
  output_1080p.mp4
```

关键参数说明：
- `-movflags +faststart`：让 moov atom 移到文件头，支持边下边播
- `-x264-params "keyint=60:min-keyint=60:scenecut=0"`：固定每 2 秒一个关键帧，禁用场景切换检测
- `-metadata ai_generated=true`：写入 AI 生成标记

---

> **本规范的解释权归软件团队所有**。如视频团队对技术规格有疑问，请在站会提出或在文档库内评论。
