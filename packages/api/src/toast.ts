export const toastRegion = '<span id="notice" role="status" aria-atomic="true"></span>';

export const toastStyles = `
#notice:not(:empty) {
  position: fixed;
  z-index: 8;
  inset: auto auto calc(var(--action-height, env(safe-area-inset-bottom, 0px)) + 14px) 50%;
  transform: translateX(-50%);
  width: max-content;
  max-width: 90vw;
  overflow-wrap: anywhere;
  pointer-events: none;
  border-radius: 24px;
  background: var(--ink);
  color: var(--bg);
  padding: 10px 16px;
  font-size: 15px;
}`;

export function mountToast() {
  const notice = document.getElementById('notice');
  if (!notice) throw new Error('Missing toast region');
  let timer: number | undefined;
  return function notify(message: string, duration = 2400) {
    window.clearTimeout(timer);
    notice.textContent = message;
    if (message) timer = window.setTimeout(() => { notice.textContent = ''; }, duration);
  };
}
