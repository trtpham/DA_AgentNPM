import type { Ref } from 'vue';
import type { User } from '~/utils/types';

const EIGHT_HOURS = 8 * 3_600;

/** Cả ứng dụng dùng chung một ref: mỗi lần gọi useCookie tạo ref riêng, đồng bộ trễ nên phiên vừa mở có thể bị coi là chưa có. */
export function useToken(): Ref<string | null> {
  const app = useNuxtApp() as ReturnType<typeof useNuxtApp> & { _token?: Ref<string | null> };
  app._token ??= useCookie<string | null>('didau-token', { maxAge: EIGHT_HOURS, sameSite: 'lax', default: () => null });
  return app._token;
}

export const useUser = () => useState<User | null>('user', () => null);

/** Lỗi luôn là một câu tiếng Việt hiển thị được. */
export function errorText(error: unknown): string {
  const data = (error as { data?: { error?: string; data?: { error?: string } } }).data;
  return data?.error ?? data?.data?.error ?? 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
}

/** Gọi API kèm phiên đăng nhập. Trên máy chủ đi thẳng trong mạng nội bộ, trên trình duyệt đi qua /api. */
export function useApi() {
  const token = useToken();
  const user = useUser();
  const ip = import.meta.server ? useRequestEvent()?.node.req.socket.remoteAddress : undefined;
  const baseURL = import.meta.server ? `${useRuntimeConfig().apiBase}/api` : '/api';
  return $fetch.create({
    baseURL,
    onRequest({ options }) {
      if (ip) options.headers.set('x-forwarded-for', ip);
      if (token.value) options.headers.set('authorization', `Bearer ${token.value}`);
    },
    onResponseError({ response, options }) {
      if (response.status !== 401 || !token.value || options.headers.get('authorization') !== `Bearer ${token.value}`) return;
      token.value = null;
      user.value = null;
    },
  });
}

export function useSession() {
  const token = useToken();
  const user = useUser();
  const api = useApi();
  const open = (session: { token: string; user: User }) => {
    token.value = session.token;
    user.value = session.user;
  };
  const load = async () => {
    if (token.value && !user.value) user.value = await api<User>('/auth/me').catch(() => null);
  };
  const close = async () => {
    token.value = null;
    user.value = null;
    await navigateTo('/');
  };
  return { token, user, open, load, close };
}

/** Đọc dữ liệu cho trang, chạy cả trên máy chủ lẫn trình duyệt. */
export function useLoad<T>(key: string | (() => string), path: string | (() => string), query?: () => Record<string, unknown>) {
  const api = useApi();
  const of = (value: string | (() => string)) => (typeof value === 'function' ? value() : value);
  return useAsyncData<T>(of(key), () => api<T>(of(path), { query: query?.() }) as Promise<T>, { watch: query ? [query] : undefined, dedupe: 'cancel' });
}
