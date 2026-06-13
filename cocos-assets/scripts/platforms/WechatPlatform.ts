import { AdResult, IPlatformAdapter, IStorageAdapter } from './IPlatformAdapter';

/**
 * 微信小游戏平台适配。
 * 全局对象：wx.*
 */
declare const wx: any;

/**
 * 微信存储：基于 wx.setStorageSync / getStorageSync。
 */
class WechatStorage implements IStorageAdapter {
  get(key: string): string | null {
    try { return wx.getStorageSync(key) ?? null; } catch { return null; }
  }
  set(key: string, value: string): void {
    try { wx.setStorageSync(key, value); } catch (err) { console.warn('[WechatStorage] set failed', err); }
  }
  remove(key: string): void {
    try { wx.removeStorageSync(key); } catch { /* ignore */ }
  }
  clear(): void {
    try { wx.clearStorageSync(); } catch { /* ignore */ }
  }
}

/**
 * 微信激励视频广告封装。
 */
class WechatRewardedAd {
  private adInstance: any = null;

  constructor(private adUnitId: string) {
    if (typeof wx !== 'undefined' && wx.createRewardedVideoAd) {
      this.adInstance = wx.createRewardedVideoAd({ adUnitId });
    }
  }

  show(): Promise<AdResult> {
    return new Promise((resolve) => {
      if (!this.adInstance) { resolve({ success: false, reason: 'sdk_unavailable' }); return; }
      const onClose = (res: any) => {
        this.adInstance.offClose(onClose);
        resolve({ success: !!(res && res.isEnded), reward: res });
      };
      this.adInstance.onClose(onClose);
      this.adInstance.load().then(() => this.adInstance.show()).catch((err: any) => {
        this.adInstance.offClose(onClose);
        resolve({ success: false, reason: 'load_failed' });
      });
    });
  }
}

export class WechatPlatform implements IPlatformAdapter {
  readonly name = 'wechat' as const;
  storage: IStorageAdapter = new WechatStorage();
  private adCache: Map<string, WechatRewardedAd> = new Map();

  private getAd(slotId: string): WechatRewardedAd {
    let ad = this.adCache.get(slotId);
    if (!ad) {
      // 实际项目中 adUnitId 应从配置读取
      const adUnitId = this.getAdUnitId(slotId);
      ad = new WechatRewardedAd(adUnitId);
      this.adCache.set(slotId, ad);
    }
    return ad;
  }

  private getAdUnitId(slotId: string): string {
    // TODO: 实际从 config.ad_config.slots 读取
    return 'adunit-' + slotId;
  }

  async showAd(slotId: string): Promise<AdResult> {
    return this.getAd(slotId).show();
  }

  async share(params: { title?: string; imageUrl?: string; query?: string }): Promise<boolean> {
    return new Promise((resolve) => {
      if (typeof wx === 'undefined' || !wx.shareAppMessage) { resolve(false); return; }
      try {
        wx.shareAppMessage({
          title: params.title || '一起来玩 SyGame',
          imageUrl: params.imageUrl,
          query: params.query,
        });
        resolve(true);
      } catch { resolve(false); }
    });
  }

  showToast(msg: string, duration = 2000): void {
    if (typeof wx !== 'undefined' && wx.showToast) {
      wx.showToast({ title: msg, icon: 'none', duration });
    }
  }

  getSystemInfo() {
    if (typeof wx === 'undefined' || !wx.getSystemInfoSync) {
      return { platform: 'wechat', version: 'unknown', model: 'unknown' };
    }
    const info = wx.getSystemInfoSync();
    return { platform: info.platform, version: info.version, model: info.model };
  }

  reportError(err: Error, context?: Record<string, unknown>): void {
    if (typeof wx !== 'undefined' && wx.onError) {
      wx.onError(this.serializeError(err));
    }
    console.error('[WechatPlatform] error', err, context);
  }

  reportEvent(name: string, data?: Record<string, unknown>): void {
    // 接入微信数据上报
    console.log('[WechatPlatform] event', name, data);
  }

  private serializeError(err: Error): string {
    return `${err.name}: ${err.message}\n${err.stack ?? ''}`;
  }
}
