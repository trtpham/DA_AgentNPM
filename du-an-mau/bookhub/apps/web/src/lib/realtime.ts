import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { useSession } from './session';
import { useToasts } from './toast';

/** Đơn hàng đổi trạng thái thì tải lại dữ liệu đơn đang xem. */
export function useOrderUpdates() {
  const token = useSession((state) => state.token);
  const client = useQueryClient();
  useEffect(() => {
    if (!token) return undefined;
    const socket = io({ auth: { token } });
    const refresh = () => {
      void client.invalidateQueries({ queryKey: ['orders'] });
      void client.invalidateQueries({ queryKey: ['order'] });
    };
    socket.on('order:status', refresh);
    socket.on('order:invoice', refresh);
    socket.on('notice', ({ title }: { title: string }) => {
      void client.invalidateQueries({ queryKey: ['notices'] });
      useToasts.getState().show(title, { to: '/tai-khoan/thong-bao', label: 'Xem' });
    });
    socket.on('chat', () => void client.invalidateQueries({ queryKey: ['chat'] }));
    return () => {
      socket.disconnect();
    };
  }, [token, client]);
}
