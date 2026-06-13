import { IPlatformAdapter } from './IPlatformAdapter';
import { WechatPlatform } from './WechatPlatform';
import { DouyinPlatform } from './DouyinPlatform';
import { KuaishouPlatform } from './KuaishouPlatform';
import { WebPlatform } from './WebPlatform';

/**
 * 平台工厂：根据当前运行环境自动选择适配器。
 *
 * 检测逻辑（按优先级）：
 * 1. wx 全局对象 → 微信小游戏
 * 2. tt 全局对象 → 抖音小游戏
 * 3. ks 全局对象 → 快手小游戏
 * 4. 其他 → Web（Cocos 编辑器预览或浏览器调试）
 */
export class PlatformFactory {
  static create(forced?: 'wechat' | 'douyin' | 'kuaishou' | 'web'): IPlatformAdapter {
    if (forced) return PlatformFactory.createByName(forced);

    const g: any = typeof globalThis !== 'undefined' ? globalThis : (window as any);
    if (typeof g.wx !== 'undefined' && g.wx.getSystemInfoSync) return new WechatPlatform();
    if (typeof g.tt !== 'undefined' && g.tt.getSystemInfoSync) return new DouyinPlatform();
    if (typeof g.ks !== 'undefined' && g.ks.getSystemInfoSync) return new KuaishouPlatform();
    return new WebPlatform();
  }

  static createByName(name: 'wechat' | 'douyin' | 'kuaishou' | 'web'): IPlatformAdapter {
    switch (name) {
      case 'wechat': return new WechatPlatform();
      case 'douyin': return new DouyinPlatform();
      case 'kuaishou': return new KuaishouPlatform();
      case 'web': return new WebPlatform();
    }
  }
}
