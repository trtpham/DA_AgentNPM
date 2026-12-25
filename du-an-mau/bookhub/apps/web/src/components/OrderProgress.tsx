import { Icon, type IconName } from './Icon';

const STEPS: { statuses: string[]; label: string; icon: IconName }[] = [
  { statuses: ['pending', 'paid'], label: 'Đã đặt', icon: 'check' },
  { statuses: ['packing'], label: 'Đóng gói', icon: 'box' },
  { statuses: ['shipped'], label: 'Đang giao', icon: 'truck' },
  { statuses: ['delivered'], label: 'Đã nhận', icon: 'book' },
];

/** Bốn chặng của đơn. Đơn đã hủy hoặc trả không có chặng nào nên không vẽ. */
export function OrderProgress({ status }: { status: string }) {
  const current = STEPS.findIndex((step) => step.statuses.includes(status));
  if (current < 0) return null;
  return (
    <ol className="relative mt-8 grid grid-cols-4">
      <span aria-hidden className="absolute top-6 right-[12.5%] left-[12.5%] h-1 bg-stone-200">
        <span className="block h-full origin-left bg-la transition-transform duration-700" style={{ transform: `scaleX(${current / (STEPS.length - 1)})` }} />
      </span>
      {STEPS.map((step, index) => (
        <li key={step.label} aria-current={index === current ? 'step' : undefined} className="relative flex flex-col items-center gap-2">
          <span className={`grid size-12 place-items-center rounded-full border-4 border-paper transition-colors duration-700 ${index <= current ? 'bg-la text-white' : 'bg-stone-200 text-stone-500'} ${index === current ? 'ring-3 ring-la' : ''}`}><Icon name={step.icon} /></span>
          <span className={`font-display text-xl ${index <= current ? '' : 'text-stone-500'}`}>{step.label}</span>
        </li>
      ))}
    </ol>
  );
}
