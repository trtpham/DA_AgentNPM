import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { User } from './types';

interface SessionState {
  token: string | null;
  user: User | null;
  signIn(token: string, user: User): void;
  update(user: User): void;
  renew(token: string): void;
  signOut(): void;
}

/** Phiên chỉ sống trong tab đang mở, đóng tab là đăng xuất. */
export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      signIn: (token, user) => set({ token, user }),
      update: (user) => set({ user }),
      renew: (token) => set({ token }),
      signOut: () => set({ token: null, user: null }),
    }),
    { name: 'bookhub-session', storage: createJSONStorage(() => sessionStorage) },
  ),
);
