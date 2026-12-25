import axios, { type AxiosError } from 'axios';

const TOKEN = 'bookhub-admin-token';
const USER = 'bookhub-admin-user';

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'STAFF' | 'ADMIN';
}

export const session = {
  get token() {
    return sessionStorage.getItem(TOKEN);
  },
  get user(): Staff | null {
    return JSON.parse(sessionStorage.getItem(USER) ?? 'null');
  },
  open(token: string, user: Staff) {
    sessionStorage.setItem(TOKEN, token);
    sessionStorage.setItem(USER, JSON.stringify(user));
  },
  close() {
    sessionStorage.removeItem(TOKEN);
    sessionStorage.removeItem(USER);
  },
};

const http = axios.create({ baseURL: '/api', timeout: 20_000 });

http.interceptors.request.use((request) => {
  if (session.token) request.headers.Authorization = `Bearer ${session.token}`;
  return request;
});

http.interceptors.response.use(undefined, (error: AxiosError<{ error?: string }>) => {
  if (error.response?.status === 401 && session.token) {
    session.close();
    window.location.reload();
  }
  return Promise.reject(new Error(error.response?.data?.error ?? 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'));
});

export const get = async <T>(url: string, params?: object) => (await http.get<T>(url, { params })).data;
export const send = async <T = unknown>(method: 'post' | 'put' | 'patch' | 'delete', url: string, data?: object) => (await http.request<T>({ method, url, data })).data;

export async function upload<T>(url: string, field: string, file: File) {
  const form = new FormData();
  form.append(field, file);
  return (await http.post<T>(url, form)).data;
}

export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export const download = async (url: string, name: string) => saveBlob((await http.get<Blob>(url, { responseType: 'blob' })).data, name);
