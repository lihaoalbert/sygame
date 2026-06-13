// @ts-check
/**
 * 简易 Toast 提示。
 * @param {string} msg
 * @param {number} [duration=2000]
 */
export function toast(msg, duration = 2000) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => {
    t.style.transition = 'opacity 0.3s, transform 0.3s';
    t.style.opacity = '0';
    t.style.transform = 'translate(-50%, -10px)';
    setTimeout(() => t.remove(), 300);
  }, duration);
}
