import { AdResult, IPlatformAdapter, IStorageAdapter } from './IPlatformAdapter';

/**
 * Web 平台适配（用于 Cocos Creator 浏览器预览调试）。
 * 浏览器环境无 wx/tt/ks，使用 localStorage + 模拟广告。
 */
class WebStorage implements IStorageAdapter {
  get(key: string): string | null {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  set(key: string, value: string): void {
    try { localStorage.setItem(key, value); } catch (err) { console.warn('[WebStorage] set failed', err); }
  }
  remove(key: string): void {
    try { localStorage.removeItem(key); } catch { /* ignore */ }
  }
  clear(): void {
    try { localStorage.clear(); } catch { /* ignore */ }
  }
}

/**
 * 模拟激励视频：1.5s 等待，70% 成功。
 */
function mockShowAd(slotId: string): Promise<AdResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const success = Math.random() < 0.7;
      resolve({ success, reward: success ? { slot: slotId } : undefined });
    }, 1500);
  });
}

export class WebPlatform implements IPlatformAdapter {
  readonly name = 'web' as const;
  storage: IStorageAdapter = new WebStorage();

  async showAd(_slotId: string): Promise<AdResult> {
    return mockShowAd(_slotId);
  }

  async share(_params: { title?: string; imageUrl?: string; query?: string }): Promise<boolean> {
    console.log('[WebPlatform] share (mock)', _params);
    return true;
  }

  showToast(msg: string, _duration = 2000): void {
    console.log('[WebPlatform] toast:', msg);
  }

  getSystemInfo() {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown';
    return { platform: 'web', version: '0.0.0', model: ua };
  }

  reportError(err: Error, context?: Record<string, unknown>): void {
    console.error('[WebPlatform] error', err, context);
  }

  reportEvent(name: string, data?: Record<string, unknown>): void {
    console.log('[WebPlatform] event', name, data);
  }
}
