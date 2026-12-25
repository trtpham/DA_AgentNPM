import { useEffect, useRef, useState } from 'react';
import type { ShelfBook } from '../lib/types';
import { type ShelfHandle, openShelf } from '../stage/shelf-scene';

/** Khung vẽ kệ sách 3D. Trả về null khi máy không vẽ được, để nơi gọi dùng kệ phẳng. */
export function Shelf3D({ books, index, onChoose, onFail }: { books: ShelfBook[]; index: number; onChoose(index: number): void; onFail(): void }) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<ShelfHandle | null>(null);
  const [first] = useState(index);
  const callbacks = useRef({ onChoose, onFail });
  callbacks.current = { onChoose, onFail };
  useEffect(() => {
    try {
      handle.current = openShelf(host.current!, host.current!.parentElement!.querySelector<HTMLElement>('.shelf-keys')!, books, first, (next) => callbacks.current.onChoose(next));
    } catch {
      callbacks.current.onFail();
    }
    return () => handle.current?.stop();
  }, [books, first]);
  useEffect(() => handle.current?.choose(index), [index]);
  return <div ref={host} aria-hidden className="absolute inset-0" />;
}
