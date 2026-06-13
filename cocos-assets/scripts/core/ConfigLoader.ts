import { GameConfig, Branch, Video, Ending } from './types';

/**
 * 配置加载器：构建索引、校验配置、检测分支环路。
 */
export class ConfigLoader {
  /**
   * 加载并校验远程配置。
   * @param url 阿里云 CDN 上的 config.json URL
   */
  static async loadFromUrl(url: string): Promise<{ config: GameConfig; index: ConfigIndex }> {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Config load failed: HTTP ${res.status}`);
    const raw = await res.json() as GameConfig;
    return ConfigLoader.fromObject(raw);
  }

  /**
   * 从已加载对象构造索引。
   */
  static fromObject(raw: GameConfig): { config: GameConfig; index: ConfigIndex } {
    ConfigLoader.validate(raw);
    return { config: raw, index: new ConfigIndex(raw) };
  }

  static validate(raw: GameConfig): void {
    if (!raw || typeof raw !== 'object') throw new Error('Invalid config: not an object');
    const required: (keyof GameConfig)[] = ['version', 'signature', 'min_app_version', 'videos', 'branches', 'endings', 'ad_config', 'platform_overrides'];
    for (const k of required) {
      if (!(k in raw)) throw new Error(`Missing required field: ${k}`);
    }
    if (!Array.isArray(raw.videos) || raw.videos.length === 0) {
      throw new Error('videos must be a non-empty array');
    }

    const ids = new Set(raw.videos.map((v) => v.id));
    for (const b of raw.branches) {
      if (!ids.has(b.from_video)) throw new Error(`Branch ${b.id}: from_video not found: ${b.from_video}`);
      for (const opt of b.options) {
        if (!ids.has(opt.to_video)) throw new Error(`Branch ${b.id}: option to_video not found: ${opt.to_video}`);
      }
    }
    for (const e of raw.endings) {
      if (!ids.has(e.id)) throw new Error(`Ending not found in videos: ${e.id}`);
    }

    ConfigLoader.detectCycles(raw);
  }

  /**
   * 检测从任一视频节点出发的有向图是否有环。
   * PRD v2.1 不再要求 start_video 字段，所有视频节点都作为潜在入口。
   */
  static detectCycles(config: GameConfig): void {
    const adj = new Map<string, string[]>();
    for (const v of config.videos) adj.set(v.id, []);
    for (const b of config.branches) {
      for (const opt of b.options) adj.get(b.from_video)!.push(opt.to_video);
    }

    const WHITE = 0, GRAY = 1, BLACK = 2;
    const color = new Map<string, number>();
    adj.forEach((_, k) => color.set(k, WHITE));

    const dfs = (u: string, path: string[]): void => {
      color.set(u, GRAY);
      for (const v of adj.get(u) || []) {
        if (color.get(v) === GRAY) {
          throw new Error(`Branch cycle detected: ${[...path, u, v].join(' -> ')}`);
        }
        if (color.get(v) === WHITE) dfs(v, [...path, u]);
      }
      color.set(u, BLACK);
    };

    for (const v of config.videos) {
      if (color.get(v.id) === WHITE) dfs(v.id, []);
    }
  }
}

/**
 * 索引化配置，提供便捷查询。
 */
export class ConfigIndex {
  private videoIndex: Map<string, Video>;
  private branchIndex: Map<string, Branch>;
  private endingIds: Set<string>;
  private endingIndex: Map<string, Ending>;

  constructor(public readonly config: GameConfig) {
    this.videoIndex = new Map(config.videos.map((v) => [v.id, v]));
    this.branchIndex = new Map(config.branches.map((b) => [b.from_video, b]));
    this.endingIds = new Set(config.endings.map((e) => e.id));
    this.endingIndex = new Map(config.endings.map((e) => [e.id, e]));
  }

  getVideo(id: string): Video | undefined { return this.videoIndex.get(id); }
  getBranch(fromVideoId: string): Branch | undefined { return this.branchIndex.get(fromVideoId); }
  isEnding(id: string): boolean { return this.endingIds.has(id); }
  getEnding(id: string): Ending | undefined { return this.endingIndex.get(id); }
  getAllEndings(): Ending[] { return this.config.endings; }
}
