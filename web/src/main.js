// @ts-check
/**
 * Web Demo 入口。
 * 启动 Engine，传入 Web 平台适配。
 */
import { Engine } from './core/Engine.js';
import { WebStorage } from './adapters/WebStorage.js';
import { WebAd } from './adapters/WebAd.js';

const stage = document.getElementById('stage');
if (!stage) {
  throw new Error('找不到 #stage 元素');
}

const engine = new Engine({
  configUrl: './config.json',
  storage: new WebStorage(),
  adAdapter: new WebAd(),
});

engine.init(stage);

// 调试：暴露到 window
window.__sygame = engine;
