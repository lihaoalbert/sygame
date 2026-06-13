import { _decorator, Component, director, assetManager, JsonAsset, Node } from 'cc';
import { Engine, EngineCallbacks } from './core/Engine';
import { ConfigLoader, ConfigIndex } from './core/ConfigLoader';
import { GameConfig, Video, Branch } from './core/types';
import { PlatformFactory } from './platforms/PlatformFactory';
import { IPlatformAdapter } from './platforms/IPlatformAdapter';

const { ccclass, property } = _decorator;

/**
 * 主入口组件。
 * 挂载到任意场景的根节点上，调用 start() 启动引擎。
 *
 * 用法：
 *   const app = this.node.addComponent(GameApp);
 *   app.start();
 */
@ccclass('GameApp')
export class GameApp extends Component {
  @property({ tooltip: '配置文件 URL（生产环境指向阿里云 CDN）' })
  configUrl: string = 'https://cdn.your-domain.com/config.json';

  @property({ tooltip: '是否在 start() 时自动启动' })
  autoStart: boolean = true;

  private engine: Engine | null = null;
  private platform: IPlatformAdapter | null = null;

  onLoad() {
    if (this.autoStart) this.start();
  }

  /**
   * 启动游戏。
   * 流程：检测平台 → 加载配置 → 初始化引擎 → 派发到 StartScene
   */
  async start() {
    try {
      // 1. 平台适配
      this.platform = PlatformFactory.create();
      console.log(`[GameApp] platform: ${this.platform.name}`);

      // 2. 加载配置
      const { config, index } = await this.loadConfig();
      console.log(`[GameApp] config version: ${config.version}, videos: ${config.videos.length}`);

      // 3. 初始化引擎
      const callbacks: EngineCallbacks = {
        onShowStart: (hasSave) => this.handleShowStart(hasSave),
        onShowVideo: (video) => this.handleShowVideo(video),
        onShowBranch: (branch) => this.handleShowBranch(branch),
        onShowEnding: (video) => this.handleShowEnding(video),
        onError: (err) => this.handleError(err),
      };
      this.engine = new Engine(config, index, this.platform, callbacks);
      this.engine.start();
    } catch (err) {
      this.handleError(err as Error);
    }
  }

  private async loadConfig(): Promise<{ config: GameConfig; index: ConfigIndex }> {
    // 优先从 resources 加载本地配置（用于 Cocos Creator 调试）
    return new Promise((resolve, reject) => {
      assetManager.loadBundle('resources', (err, bundle) => {
        if (err) { reject(err); return; }
        bundle.load('config', JsonAsset, (e, asset) => {
          if (e) {
            // fallback: 从 URL 加载
            ConfigLoader.loadFromUrl(this.configUrl).then(resolve).catch(reject);
            return;
          }
          try {
            const raw = asset.json as GameConfig;
            const result = ConfigLoader.fromObject(raw);
            resolve(result);
          } catch (parseErr) {
            reject(parseErr);
          }
        });
      });
    });
  }

  // === 引擎事件处理（由 UI Scene 实现） ===

  protected handleShowStart(hasSave: boolean): void {
    console.log(`[GameApp] onShowStart hasSave=${hasSave}`);
    director.loadScene('StartScene');
  }

  protected handleShowVideo(video: Video): void {
    console.log(`[GameApp] onShowVideo ${video.id}`);
    // 通过事件总线通知 VideoScene（推荐做法）或直接切换场景
    director.loadScene('VideoScene');
  }

  protected handleShowBranch(branch: Branch): void {
    console.log(`[GameApp] onShowBranch ${branch.id}`);
    // 由 VideoScene 监听分支事件并展示
  }

  protected handleShowEnding(video: Video): void {
    console.log(`[GameApp] onShowEnding ${video.id}`);
    director.loadScene('EndingScene');
  }

  protected handleError(err: Error): void {
    console.error('[GameApp] error', err);
    this.platform?.reportError(err);
    // TODO: 弹一个错误提示
  }

  // === 公共 API：供 UI 调用 ===

  getEngine(): Engine | null { return this.engine; }
  getPlatform(): IPlatformAdapter | null { return this.platform; }
}
