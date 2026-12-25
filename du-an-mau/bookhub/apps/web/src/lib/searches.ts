import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SearchState {
  terms: string[];
  keep(term: string): void;
  forget(): void;
}

/** Sáu lần tìm gần nhất, chỉ lưu trên máy của khách. */
export const useSearches = create<SearchState>()(
  persist(
    (set) => ({
      terms: [],
      keep: (term) => set(({ terms }) => (term.length < 2 ? { terms } : { terms: [term, ...terms.filter((item) => item !== term)].slice(0, 6) })),
      forget: () => set({ terms: [] }),
    }),
    { name: 'bookhub-searches' },
  ),
);
