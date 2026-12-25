/** Cho bìa sách bay từ chỗ vừa bấm vào biểu tượng giỏ hàng. */
export function flyToCart(from: Element | null) {
  const cover = from?.querySelector('img');
  const cart = document.querySelector('#cart-link');
  if (!cover || !cart || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const start = cover.getBoundingClientRect();
  const end = cart.getBoundingClientRect();
  const copy = cover.cloneNode() as HTMLImageElement;
  copy.removeAttribute('class');
  Object.assign(copy.style, { position: 'fixed', left: `${start.left}px`, top: `${start.top}px`, width: `${start.width}px`, height: `${start.height}px`, zIndex: '60', borderRadius: '4px', pointerEvents: 'none', transformOrigin: 'center' });
  document.body.append(copy);
  const x = end.left + end.width / 2 - (start.left + start.width / 2);
  const y = end.top + end.height / 2 - (start.top + start.height / 2);
  const scale = 26 / start.width;
  // đường cong có đỉnh cao hơn cả hai đầu: tung lên rồi rơi gọn vào giỏ
  const top = Math.min(0, y) - 70;
  const frames = Array.from({ length: 15 }, (_, step) => {
    const t = step / 14;
    const [a, b, c] = [(1 - t) ** 2, 2 * t * (1 - t), t * t];
    const size = t < 0.18 ? 1 + t * 0.35 : 1.063 + (scale - 1.063) * ((t - 0.18) / 0.82) ** 0.75;
    return { transform: `translate(${b * x * 0.35 + c * x}px, ${a * 0 + b * top + c * y}px) scale(${size}) rotate(${Math.sin(t * Math.PI * 1.5) * -16}deg)`, opacity: t < 0.88 ? 1 : (1 - t) * 6 + 0.28, boxShadow: `0 ${(1 - t) * 30}px ${(1 - t) * 40}px -10px rgb(0 0 0 / 0.45)` };
  });
  copy
    .animate(frames, { duration: 780, easing: 'cubic-bezier(.4,0,.55,1)' })
    .finished.finally(() => copy.remove());
}
