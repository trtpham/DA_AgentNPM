import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import { useToasts } from '../lib/toast';
import { Button } from './ui';

export function FollowButton({ name }: { name: string }) {
  const user = useSession((state) => state.user);
  const client = useQueryClient();
  const navigate = useNavigate();
  const show = useToasts((state) => state.show);
  const { data } = useQuery({ queryKey: ['following'], queryFn: api.following, enabled: Boolean(user) });
  const followed = data?.includes(name) ?? false;
  const save = useMutation({
    mutationFn: () => api.follow(name, !followed),
    onSuccess: () => {
      show(followed ? `Đã thôi theo dõi ${name}` : `Có sách mới của ${name}, chúng tôi sẽ báo bạn`);
      return Promise.all([client.invalidateQueries({ queryKey: ['following'] }), client.invalidateQueries({ queryKey: ['author', name] })]);
    },
  });
  return <Button variant="secondary" aria-pressed={followed} disabled={save.isPending} className="aria-pressed:border-la aria-pressed:text-la" onClick={() => (user ? save.mutate() : navigate('/dang-nhap', { state: { from: window.location.pathname } }))}>{followed ? 'Đang theo dõi' : 'Theo dõi tác giả'}</Button>;
}
