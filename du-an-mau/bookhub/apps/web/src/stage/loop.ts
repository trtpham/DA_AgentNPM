/** Vòng vẽ chỉ chạy khi khung đang nằm trong màn hình và còn thứ gì đó chuyển động. */
export function runLoop(host: HTMLElement, frame: (seconds: number, now: number) => boolean) {
  let handle = 0;
  let last = 0;
  let visible = true;
  let awake = true;
  const tick = (now: number) => {
    handle = 0;
    const seconds = Math.min(0.05, last ? (now - last) / 1_000 : 0.016);
    last = now;
    awake = frame(seconds, now);
    if (awake) schedule();
    else last = 0;
  };
  const schedule = () => {
    if (!handle && visible && !document.hidden) handle = requestAnimationFrame(tick);
  };
  const wake = () => {
    awake = true;
    schedule();
  };
  const seen = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    if (visible) wake();
  });
  seen.observe(host);
  const sized = new ResizeObserver(wake);
  sized.observe(host);
  document.addEventListener('visibilitychange', wake);
  return {
    wake,
    stop: () => {
      cancelAnimationFrame(handle);
      handle = -1;
      seen.disconnect();
      sized.disconnect();
      document.removeEventListener('visibilitychange', wake);
    },
  };
}

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
