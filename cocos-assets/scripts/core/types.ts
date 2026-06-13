/**
 * 共享类型定义 — 与 PRD v2.1 §十二 + docs/config.schema.json 对齐
 */

/** 单条剧情视频（含主线、结局、过渡） */
export interface Video {
  id: string;
  title: string;
  url: string;
  /** semver 简写，如 v001 = v1.0.0 */
  version: string;
  /** 时长（秒） */
  duration: number;
  /** 文件字节数 */
  size_bytes: number;
  /** SHA-256 哈希（十六进制小写），用于完整性校验 */
  hash_sha256: string;
  /** 720p 或 1080p */
  resolution: '720p' | '1080p';
  /** 720p=2000, 1080p=4000 */
  bitrate_kbps: 2000 | 4000;
  /** 关键帧间隔（秒），1 或 2 */
  keyframe_interval_seconds: 1 | 2;
  /** 帧率：24 / 25 / 30 */
  frame_rate: 24 | 25 | 30;
  /** AI 生成标识，恒为 true */
  ai_generated: true;
  /** SRT 字幕 URL（可选） */
  subtitles_url?: string;
  /** 缩略图 URL（可选） */
  thumbnail_url?: string;
  /** 广告触发时间点（秒，相对视频起点） */
  ad_trigger_points?: number[];
}

/** 分支选项 */
export interface BranchOption {
  label: string;
  to_video: string;
}

/** 分支节点 */
export interface Branch {
  id: string;
  from_video: string;
  trigger_time: number;
  /** 断网/无法点击时自动选择的 options 索引（0 或 1） */
  auto_select_default_index: 0 | 1;
  options: BranchOption[];
}

/** 结局 */
export interface Ending {
  id: string;
  is_hidden: boolean;
  /** 普通结局为 null，隐藏结局绑定广告位 ID */
  ad_slot: string | null;
}

/** 广告频次控制 */
export interface AdFrequencyCap {
  per_slot_interval_seconds: number;
  per_game_max: number;
  per_day_max: number;
}

/** AB 测试配置 */
export interface AdABTest {
  enabled: boolean;
  variant: 'default' | 'variant_a' | 'variant_b';
}

/** 广告配置 */
export interface AdConfig {
  frequency_cap: AdFrequencyCap;
  ab_test?: AdABTest;
}

/** 单平台差异化配置 */
export interface PlatformOverride {
  ad_unit_id_rewind?: string;
  ad_unit_id_unlock?: string;
  share_text?: string;
}

/** 平台覆盖配置 */
export interface PlatformOverrides {
  wechat: PlatformOverride;
  douyin?: PlatformOverride;
  kuaishou?: PlatformOverride;
}

/** 顶层配置 */
export interface GameConfig {
  version: string;
  signature: string;
  update_url?: string;
  rollback_version?: string;
  min_app_version: string;
  videos: Video[];
  branches: Branch[];
  endings: Ending[];
  ad_config: AdConfig;
  platform_overrides: PlatformOverrides;
}

/** 运行时游戏状态（本地存储） */
export interface GameState {
  currentVideoId: string | null;
  branchHistory: string[];
  unlockedEndings: string[];
  lastUpdated: number;
}

/** 广告调用结果 */
export type AdResult = { success: boolean; reason?: string; reward?: unknown };
