import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useToasts } from '../lib/toast';

export function Toasts() {
  const { items, close } = useToasts();
  return (
    <div role="status" aria-live="polite" className="fixed top-36 right-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
      <AnimatePresence>
        {items.map((toast) => (
          <motion.div key={toast.id} layout initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-start gap-3 rounded bg-ink px-4 py-3 text-stone-50 shadow-lg">
            <p className="flex-1">
              {toast.text} {toast.link && <Link to={toast.link.to} onClick={() => close(toast.id)} className="font-medium whitespace-nowrap text-hoe underline underline-offset-4">{toast.link.label}</Link>}
              {toast.act && <button type="button" onClick={() => { toast.act!.run(); close(toast.id); }} className="font-medium whitespace-nowrap text-hoe underline underline-offset-4">{toast.act.label}</button>}
            </p>
            <button type="button" aria-label="Đóng" onClick={() => close(toast.id)} className="text-stone-400 hover:text-white">×</button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
