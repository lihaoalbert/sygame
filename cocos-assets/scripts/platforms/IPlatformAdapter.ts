import type { AdResult } from '../core/types';
export type { AdResult };

/**
 * 平台存储接口。
 */
export interface IStorageAdapter {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
  clear(): void;
}

/**
 * 平台适配层接口。
 * 每个平台（微信/抖音/快手/Web）实现一套。
 */
export interface IPlatformAdapter {
  /** 平台标识 */
  readonly name: 'wechat' | 'douyin' | 'kuaishou' | 'web';

  /** 存储 */
  storage: IStorageAdapter;

  /**
   * 展示广告。
   * @param slotId 广告位 ID（rewind / unlock_hidden / post_game_reward 等）
   */
  showAd(slotId: string): Promise<AdResult>;

  /**
   * 分享给好友。
   */
  share(params: { title?: string; imageUrl?: string; query?: string }): Promise<boolean>;

  /**
   * 系统 Toast。
   */
  showToast(msg: string, duration?: number): void;

  /**
   * 设备 / 系统信息。
   */
  getSystemInfo(): { platform: string; version: string; model: string };

  /**
   * 错误上报（崩溃 / 业务异常）。
   */
  reportError(err: Error, context?: Record<string, unknown>): void;

  /**
   * 业务事件上报（启动 / 视频完成 / 广告点击等）。
   */
  reportEvent(name: string, data?: Record<string, unknown>): void;
}
