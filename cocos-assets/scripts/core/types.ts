/**
 * 共享类型定义
 */

export interface Video {
  id: string;
  title: string;
  url: string;
  duration: number;
  ai_generated?: boolean;
  is_hidden?: boolean;
  unlock_ad?: boolean;
  next_video?: string | null;
}

export interface BranchOption {
  label: string;
  to_video: string;
}

export interface Branch {
  id: string;
  from_video: string;
  trigger_time: number;
  options: BranchOption[];
}

export interface Ending {
  id: string;
  is_hidden?: boolean;
  unlock_ad?: boolean;
}

export interface AdSlotConfig {
  type: 'rewarded_video' | 'banner' | string;
}

export interface AdFrequencyCap {
  per_slot_interval_seconds: number;
  per_game_max: number;
  per_day_max: number;
}

export interface AdConfig {
  frequency_cap: AdFrequencyCap;
  slots?: Record<string, AdSlotConfig>;
}

export interface GameConfig {
  version: string;
  checksum: string;
  signature: string;
  min_app_version: string;
  start_video: string;
  videos: Video[];
  branches: Branch[];
  endings: Ending[];
  ad_config: AdConfig;
}

export interface GameState {
  currentVideoId: string | null;
  branchHistory: string[];
  unlockedEndings: string[];
  lastUpdated: number;
}

export type AdResult = { success: boolean; reason?: string; reward?: unknown };
