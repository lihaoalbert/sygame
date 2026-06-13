// @ts-check
/**
 * Web 平台广告适配：模拟激励视频。
 * - 1.5s 等待模拟广告播放
 * - 70% 概率模拟成功，30% 失败（用于演示错误处理）
 * - 用户也可点"取消"主动失败
 */
export class WebAd {
  /**
   * @param {string} slotId
   * @returns {Promise<{success: boolean, reward?: any}>}
   */
  showAd(slotId) {
    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.className = 'modal-backdrop';
      modal.innerHTML = `
        <div class="modal">
          <h4>激励视频广告（${slotId}）</h4>
          <p>这是 Web Demo 的广告占位。等待 1.5 秒后视为播放完成。</p>
          <div class="modal-actions">
            <button class="btn btn-ghost" data-act="cancel">取消</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      const timer = setTimeout(() => {
        cleanup();
        // 70% 模拟成功
        const success = Math.random() < 0.7;
        resolve({ success, reward: success ? { slot: slotId } : undefined });
      }, 1500);

      const onCancel = () => {
        cleanup();
        resolve({ success: false });
      };

      const cleanup = () => {
        clearTimeout(timer);
        modal.remove();
      };

      modal.querySelector('[data-act="cancel"]').addEventListener('click', onCancel);
    });
  }
}
