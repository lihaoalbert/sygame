// @ts-check
/**
 * 配置加载与校验。
 * 加载 config.json，构建索引，并做基础校验。
 */
export class ConfigLoader {
  /**
   * @param {string} url
   * @returns {Promise<import('./types.js').GameConfig>}
   */
  static async load(url) {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`配置加载失败: HTTP ${res.status}`);
    const raw = await res.json();
    return ConfigLoader.validate(raw);
  }

  /**
   * @param {any} raw
   * @returns {import('./types.js').GameConfig}
   */
  static validate(raw) {
    if (!raw || typeof raw !== 'object') throw new Error('配置格式错误');
    const required = ['version', 'start_video', 'videos', 'branches', 'endings'];
    for (const k of required) {
      if (!(k in raw)) throw new Error(`配置缺少必填字段: ${k}`);
    }
    if (!Array.isArray(raw.videos) || raw.videos.length === 0) {
      throw new Error('videos 必须为非空数组');
    }

    // 索引
    const videoIndex = new Map();
    for (const v of raw.videos) {
      if (!v.id || !v.url) throw new Error(`视频缺少 id 或 url: ${JSON.stringify(v)}`);
      videoIndex.set(v.id, v);
    }
    raw._videoIndex = videoIndex;

    // 分支校验：from_video / to_video 必须存在；环路检测
    const branchIndex = new Map();
    for (const b of raw.branches) {
      if (!videoIndex.has(b.from_video)) {
        throw new Error(`分支 ${b.id} 的 from_video 不存在: ${b.from_video}`);
      }
      for (const opt of b.options || []) {
        if (!videoIndex.has(opt.to_video)) {
          throw new Error(`分支 ${b.id} 选项 to_video 不存在: ${opt.to_video}`);
        }
      }
      branchIndex.set(b.from_video, b);
    }
    raw._branchIndex = branchIndex;

    // 结局校验
    const endingIds = new Set();
    for (const e of raw.endings) {
      if (!videoIndex.has(e.id)) {
        throw new Error(`结局 id 不在视频列表中: ${e.id}`);
      }
      endingIds.add(e.id);
    }
    raw._endingIds = endingIds;

    // 检测分支环路
    ConfigLoader.detectCycles(raw);

    return raw;
  }

  /**
   * 检测从 start_video 出发的分支引用是否存在环。
   * @param {import('./types.js').GameConfig} config
   */
  static detectCycles(config) {
    const adj = new Map();
    for (const v of config.videos) adj.set(v.id, []);
    for (const b of config.branches) {
      for (const opt of b.options) {
        adj.get(b.from_video).push(opt.to_video);
      }
    }
    const WHITE = 0, GRAY = 1, BLACK = 2;
    const color = new Map();
    for (const id of adj.keys()) color.set(id, WHITE);

    const dfs = (u) => {
      color.set(u, GRAY);
      for (const v of adj.get(u) || []) {
        if (color.get(v) === GRAY) {
          throw new Error(`分支存在环路: ${u} -> ${v}`);
        }
        if (color.get(v) === WHITE) dfs(v);
      }
      color.set(u, BLACK);
    };

    dfs(config.start_video);
  }
}

/**
 * 索引化配置的便捷方法集合。
 */
export class ConfigIndex {
  /** @param {import('./types.js').GameConfig} config */
  constructor(config) { this.config = config; }

  /** @param {string} id */
  getVideo(id) { return this.config._videoIndex.get(id); }
  /** @param {string} fromVideoId */
  getBranch(fromVideoId) { return this.config._branchIndex.get(fromVideoId); }
  /** @param {string} id */
  isEnding(id) { return this.config._endingIds.has(id); }
  /** @param {string} id */
  getEnding(id) { return this.config.endings.find((e) => e.id === id); }
  getAllEndings() { return this.config.endings; }
}
