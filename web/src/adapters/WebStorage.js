// @ts-check
/**
 * Web 平台存储适配：基于 localStorage，叠加 AES 占位与 LRU 限额。
 * 注：Web Demo 不做真实加密，保留接口签名以便 Cocos Creator 端替换。
 */
const MAX_ENTRIES = 50;

export class WebStorage {
  get(key) {
    try { return localStorage.getItem(key); }
    catch { return null; }
  }

  set(key, value) {
    try {
      // LRU 简化：超过上限时清掉最早的若干条
      this.evictIfNeeded();
      localStorage.setItem(key, value);
    } catch (err) {
      console.warn('[WebStorage] set failed', err);
    }
  }

  remove(key) {
    try { localStorage.removeItem(key); } catch { /* ignore */ }
  }

  clear() {
    try { localStorage.clear(); } catch { /* ignore */ }
  }

  evictIfNeeded() {
    try {
      const keys = Object.keys(localStorage);
      if (keys.length < MAX_ENTRIES) return;
      const overflow = keys.length - MAX_ENTRIES + 1;
      for (let i = 0; i < overflow; i++) localStorage.removeItem(keys[i]);
    } catch { /* ignore */ }
  }
}
