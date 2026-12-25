import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from './api';
import { useSession } from './session';
import { useToasts } from './toast';

/** Trạng thái yêu thích của một cuốn; khách chưa đăng nhập thì được đưa tới trang đăng nhập. */
export function useWish(book: { id: string; title: string }) {
  const user = useSession((state) => state.user);
  const client = useQueryClient();
  const navigate = useNavigate();
  const show = useToasts((state) => state.show);
  const list = useQuery({ queryKey: ['wishlist'], queryFn: api.wishlist, enabled: Boolean(user) });
  const wished = Boolean(user) && (list.data?.some((item) => item.id === book.id) ?? false);
  const save = useMutation({
    mutationFn: () => api.wish(book.id, !wished),
    onSuccess: () => {
      show(wished ? `Đã bỏ "${book.title}" khỏi yêu thích` : 'Đã lưu. Sách giảm giá chúng tôi sẽ báo bạn.', wished ? undefined : { to: '/yeu-thich', label: 'Xem' });
      return client.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });
  const toggle = () => (user ? save.mutate() : navigate('/dang-nhap', { state: { from: window.location.pathname + window.location.search } }));
  return { wished, toggle, busy: save.isPending };
}
