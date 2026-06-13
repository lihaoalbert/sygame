/**
 * Toast 工具：根据平台自动选择实现。
 * - 微信/抖音/快手：使用平台原生 Toast
 * - Web：使用 console.log（编辑器预览）
 */
import { PlatformFactory } from '../platforms/PlatformFactory';

const platform = PlatformFactory.create();

export class Toast {
  static show(msg: string, duration = 2000): void {
    platform.showToast(msg, duration);
  }
}
