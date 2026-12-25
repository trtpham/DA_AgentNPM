import { RETURN_REASONS, formatAddress, formatVnd } from '@bookhub/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AddressForm } from '../components/AddressForm';
import { Cover } from '../components/Cover';
import { EventTicket } from '../components/EventTicket';
import { Icon, type IconName } from '../components/Icon';
import { MemberCard } from '../components/MemberCard';
import { Button, Empty, Field, Notice, Pagination, Stars } from '../components/ui';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import type { Address } from '../lib/types';

const MENU: [to: string, label: string, icon: IconName][] = [
  ['/tai-khoan', 'Tổng quan', 'home'],
  ['/tai-khoan/tu-sach', 'Tủ sách của tôi', 'book'],
  ['/don-hang', 'Đơn hàng', 'box'],
  ['/yeu-thich', 'Sách yêu thích', 'heart'],
  ['/tai-khoan/thong-bao', 'Thông báo', 'bell'],
  ['/tai-khoan/su-kien', 'Sự kiện của tôi', 'calendar'],
  ['/tai-khoan/danh-gia', 'Đánh giá của tôi', 'star'],
  ['/tai-khoan/cau-hoi', 'Câu hỏi của tôi', 'question'],
  ['/tai-khoan/diem', 'Điểm thưởng', 'coin'],
  ['/tai-khoan/tra-hang', 'Yêu cầu trả hàng', 'back'],
  ['/tai-khoan/dia-chi', 'Địa chỉ giao hàng', 'pin'],
  ['/tai-khoan/bao-mat', 'Mật khẩu và bảo mật', 'lock'],
];

export function AccountLayout() {
  const signOut = useSession((state) => state.signOut);
  const client = useQueryClient();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const leave = () => {
    navigate('/');
    signOut();
    client.clear();
  };
  return (
    <div className="grid gap-x-12 gap-y-6 pt-8 md:grid-cols-[230px_1fr] md:pt-10">
      <nav aria-label="Tài khoản của tôi" className="-mx-4 flex gap-1 self-start overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:sticky md:top-[calc(var(--header)+1.5rem)] md:mx-0 md:block md:space-y-0.5 md:px-0">
        {MENU.map(([to, label, icon]) => <NavLink key={to} to={to} end={to === '/tai-khoan'} className={({ isActive }) => `flex shrink-0 items-center gap-2.5 rounded-full px-3.5 py-1.5 font-display text-xl leading-none whitespace-nowrap ${isActive ? 'bg-brand text-white' : 'hover:bg-white'}`}><Icon name={icon} className="size-5" />{t(label)}</NavLink>)}
        <button type="button" onClick={leave} className="flex shrink-0 items-center gap-2.5 rounded-full px-3.5 py-1.5 font-display text-xl leading-none whitespace-nowrap text-stone-600 hover:bg-white"><Icon name="exit" className="size-5" />{t('Đăng xuất')}</button>
      </nav>
      <div className="min-w-0"><Outlet /></div>
    </div>
  );
}

export function OverviewPage() {
  const { user } = useSession();
  const { data: loyalty } = useQuery({ queryKey: ['loyalty'], queryFn: api.loyalty });
  const waiting = useQuery({ queryKey: ['reviews', 'waiting'], queryFn: api.booksToReview });
  const resend = useMutation({ mutationFn: api.resendVerification });
  return (
    <div className="space-y-10">
      <h1 className="font-display text-5xl leading-none">Chào {user!.name}</h1>
      {!user!.verified && (
        <Notice>
          Email {user!.email} chưa được xác minh.{' '}
          {resend.isSuccess ? 'Đã gửi lại thư, bạn kiểm tra hộp thư nhé.' : <button type="button" disabled={resend.isPending} onClick={() => resend.mutate()} className="text-brand underline">Gửi lại thư xác minh</button>}
        </Notice>
      )}
      {loyalty && (
        <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,420px)_1fr]">
          <MemberCard user={user!} loyalty={loyalty} />
          <div>
            <p className="text-lg">Đã mua <strong>{formatVnd(loyalty.spent)}</strong> trong 12 tháng.</p>
            {loyalty.toNextTier !== null && (
              <>
                <div role="progressbar" aria-valuenow={Math.round((loyalty.spent / (loyalty.spent + loyalty.toNextTier)) * 100)} aria-label="Tiến độ lên hạng" className="mt-3 h-3 overflow-hidden rounded-full bg-stone-200"><div className="h-full rounded-full bg-hoe" style={{ width: `${(loyalty.spent / (loyalty.spent + loyalty.toNextTier)) * 100}%` }} /></div>
                <p className="mt-2 text-stone-700">Mua thêm {formatVnd(loyalty.toNextTier)} để lên hạng kế tiếp.</p>
              </>
            )}
            <Quick />
          </div>
        </section>
      )}
      <Profile />
      {Boolean(waiting.data?.length) && (
        <section>
          <h2 className="font-display text-3xl leading-none">Bạn thấy những cuốn này thế nào?</h2>
          <ul className="mt-4 flex flex-wrap gap-4">{waiting.data!.slice(0, 6).map((book) => <li key={book.id} className="w-24"><Link to={`/sach/${book.slug}#danh-gia`}><Cover src={book.cover} title={book.title} /><span className="mt-1 line-clamp-2 block text-sm">{book.title}</span></Link></li>)}</ul>
        </section>
      )}
    </div>
  );
}

/** Ba con số khách hay tìm nhất, bấm là tới. */
function Quick() {
  const shelf = useQuery({ queryKey: ['shelf'], queryFn: api.shelf });
  const orders = useQuery({ queryKey: ['orders', 1, 'open'], queryFn: () => api.orders(1, 'open') });
  const seats = useQuery({ queryKey: ['seats'], queryFn: api.mySeats });
  const next = seats.data?.filter((event) => dayjs(event.startsAt).isAfter(dayjs())).length ?? 0;
  const cells = [['/don-hang', orders.data?.total ?? 0, 'đơn đang giao'], ['/tai-khoan/tu-sach', shelf.data?.items.filter((item) => item.status === 'reading').length ?? 0, 'cuốn đang đọc'], ['/tai-khoan/su-kien', next, 'sự kiện sắp tới']] as const;
  return <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">{cells.map(([to, value, label]) => <Link key={to} to={to} className="group"><span className="block font-display text-5xl leading-none text-brand">{value}</span><span className="group-hover:underline">{label}</span></Link>)}</div>;
}

/** Vé các sự kiện đã giữ chỗ. */
export function MyEventsPage() {
  const { data } = useQuery({ queryKey: ['seats'], queryFn: api.mySeats });
  return (
    <>
      <h1 className="font-display text-5xl leading-none">Sự kiện của tôi</h1>
      {data?.length === 0 && <div className="mt-6"><Empty title="Bạn chưa giữ chỗ buổi nào" art="ky-nang"><Link to="/su-kien" className="text-brand underline">Xem sự kiện sắp tới</Link></Empty></div>}
      <div className="mt-6 space-y-4">{data?.map((event) => <EventTicket key={event.id} event={event} note={`Bạn giữ ${event.guests} chỗ`} />)}</div>
    </>
  );
}

export function MyQuestionsPage() {
  const { data } = useQuery({ queryKey: ['questions', 'mine'], queryFn: api.myQuestions });
  return (
    <>
      <h1 className="font-display text-5xl leading-none">Câu hỏi của tôi</h1>
      {data?.length === 0 && <div className="mt-6"><Empty title="Bạn chưa hỏi câu nào" art="triet-hoc"><p>Mở một cuốn sách rồi hỏi ở mục Hỏi đáp.</p></Empty></div>}
      <ul className="mt-6 divide-y divide-stone-200">
        {data?.map((question) => (
          <li key={question.id} className="py-5">
            <Link to={`/sach/${question.book.slug}#hoi-dap`} className="text-stone-700 hover:underline">{question.book.title}</Link>
            <p className="mt-1 font-display text-2xl leading-tight">{question.body}</p>
            {question.answer ? <p className="mt-2 max-w-prose border-l-4 border-hoe pl-4">{question.answer}</p> : <p className="mt-2 text-stone-600">Đang chờ nhà sách trả lời, gửi ngày {dayjs(question.createdAt).format('DD/MM/YYYY')}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}

function Profile() {
  const { user, update } = useSession();
  const { register, handleSubmit } = useForm({ defaultValues: { name: user!.name, phone: user!.phone ?? '' } });
  const save = useMutation({ mutationFn: api.saveProfile, onSuccess: update });
  return (
    <form onSubmit={handleSubmit((inputs) => save.mutate(inputs))} className="grid max-w-xl items-end gap-4 sm:grid-cols-2">
      <h2 className="font-display text-3xl leading-none sm:col-span-2">Thông tin cá nhân</h2>
      <Field label="Họ tên" autoComplete="name" {...register('name')} />
      <Field label="Số điện thoại" type="tel" autoComplete="tel" {...register('phone')} />
      {save.error && <div className="sm:col-span-2"><Notice tone="error">{save.error.message}</Notice></div>}
      {save.isSuccess && <div className="sm:col-span-2"><Notice tone="success">Đã lưu thông tin.</Notice></div>}
      <div><Button type="submit" disabled={save.isPending}>Lưu</Button></div>
    </form>
  );
}

export function AddressesPage() {
  const client = useQueryClient();
  const [editing, setEditing] = useState<Address | 'new'>();
  const { data } = useQuery({ queryKey: ['addresses'], queryFn: api.addresses });
  const refresh = () => client.invalidateQueries({ queryKey: ['addresses'] });
  const remove = useMutation({ mutationFn: api.removeAddress, onSuccess: refresh });
  const setDefault = useMutation({ mutationFn: (address: Address) => api.saveAddress({ ...pickInputs(address), id: address.id, isDefault: true }), onSuccess: refresh });
  return (
    <>
      <div className="flex items-center justify-between gap-4"><h1 className="font-display text-5xl leading-none">Địa chỉ giao hàng</h1><Button onClick={() => setEditing('new')}>Thêm địa chỉ</Button></div>
      {editing === 'new' && <div className="mt-6 rounded bg-white p-5 shadow-sm"><AddressForm onSaved={() => setEditing(undefined)} /></div>}
      {data?.length === 0 && !editing && <div className="mt-6"><Empty title="Bạn chưa lưu địa chỉ nào" /></div>}
      <ul className="mt-6 space-y-3">
        {data?.map((address) => (
          <li key={address.id} className="rounded bg-white p-5 shadow-sm">
            {editing !== 'new' && editing?.id === address.id ? <AddressForm address={address} onSaved={() => setEditing(undefined)} /> : (
              <div className="flex flex-wrap justify-between gap-4">
                <span><strong>{address.recipient}</strong> · {address.phone}{address.isDefault && <span className="ml-2 rounded bg-hoe/40 px-2 py-0.5 text-sm text-brand">Mặc định</span>}<br />{formatAddress(address)}</span>
                <span className="flex gap-1">
                  {!address.isDefault && <Button variant="quiet" className="!px-2" disabled={setDefault.isPending} onClick={() => setDefault.mutate(address)}>Đặt mặc định</Button>}
                  <Button variant="quiet" className="!px-2" onClick={() => setEditing(address)}>Sửa</Button>
                  <Button variant="quiet" className="!px-2" disabled={remove.isPending} onClick={() => window.confirm('Xóa địa chỉ này?') && remove.mutate(address.id)}>Xóa</Button>
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

const pickInputs = ({ recipient, phone, province, ward, street, isDefault }: Address) => ({ recipient, phone, province, ward, street, isDefault });

export function NoticesPage() {
  const client = useQueryClient();
  const [page, setPage] = useState(1);
  const { data } = useQuery({ queryKey: ['notices', page], queryFn: () => api.notices(page) });
  const read = useMutation({ mutationFn: api.readNotices, onSuccess: () => client.invalidateQueries({ queryKey: ['notices'] }) });
  return (
    <>
      <div className="flex items-center justify-between gap-4"><h1 className="font-display text-5xl leading-none">Thông báo</h1>{Boolean(data?.unread) && <Button variant="secondary" disabled={read.isPending} onClick={() => read.mutate()}>Đánh dấu đã đọc</Button>}</div>
      {data?.total === 0 && <div className="mt-6"><Empty title="Chưa có thông báo nào" /></div>}
      <ul className="mt-6 divide-y divide-stone-200">
        {data?.items.map((notice) => (
          <li key={notice.id} className="flex gap-4 py-4">
            <span aria-hidden className={`mt-2 size-2 shrink-0 rounded-full ${notice.readAt ? 'bg-stone-300' : 'bg-brand'}`} />
            <div className="flex-1">
              <p className={notice.readAt ? '' : 'font-semibold'}>{notice.link ? <Link to={notice.link} className="hover:text-brand">{notice.title}</Link> : notice.title}</p>
              <p className="text-stone-700">{notice.body}</p>
              <p className="text-sm text-stone-600 tabular-nums">{dayjs(notice.createdAt).format('HH:mm DD/MM/YYYY')}</p>
            </div>
          </li>
        ))}
      </ul>
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </>
  );
}

const DECISION = { pending: 'Đang chờ duyệt', approved: 'Đã duyệt', rejected: 'Không được duyệt' };

export function MyReviewsPage() {
  const client = useQueryClient();
  const { data } = useQuery({ queryKey: ['reviews', 'mine'], queryFn: api.myReviews });
  const remove = useMutation({ mutationFn: api.removeReview, onSuccess: () => client.invalidateQueries({ queryKey: ['reviews'] }) });
  return (
    <>
      <h1 className="font-display text-5xl leading-none">Đánh giá của tôi</h1>
      {data?.length === 0 && <div className="mt-6"><Empty title="Bạn chưa đánh giá cuốn nào" /></div>}
      <ul className="mt-6 divide-y divide-stone-200">
        {data?.map((review) => (
          <li key={review.id} className="flex gap-4 py-5">
            <Cover src={review.book.cover} title="" className="w-14 self-start" />
            <div className="flex-1">
              <Link to={`/sach/${review.book.slug}`} className="font-semibold hover:text-brand">{review.book.title}</Link>
              <p><Stars value={review.rating} /> <span className="text-sm text-stone-600">{DECISION[review.status]} · {dayjs(review.createdAt).format('DD/MM/YYYY')}</span></p>
              <p className="mt-1">{review.comment}</p>
              {review.reply && <p className="mt-2 rounded bg-white px-4 py-2.5"><strong>BookHub trả lời:</strong> {review.reply}</p>}
            </div>
            <Button variant="quiet" className="self-start" disabled={remove.isPending} onClick={() => window.confirm('Xóa đánh giá này?') && remove.mutate(review.id)}>Xóa</Button>
          </li>
        ))}
      </ul>
    </>
  );
}

export function MyReturnsPage() {
  const { data } = useQuery({ queryKey: ['returns'], queryFn: api.myReturns });
  return (
    <>
      <h1 className="font-display text-5xl leading-none">Yêu cầu trả hàng</h1>
      {data?.length === 0 && <div className="mt-6"><Empty title="Bạn chưa có yêu cầu nào"><p>Mở đơn đã giao trong 7 ngày gần đây để gửi yêu cầu.</p></Empty></div>}
      <ul className="mt-6 space-y-3">
        {data?.map((row) => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded bg-white p-4 shadow-sm">
            <span><Link to={`/don-hang/${row.order.code}`} className="font-semibold hover:text-brand">Đơn {row.order.code}</Link><br /><span className="text-stone-600">{RETURN_REASONS.find((reason) => reason.value === row.reason)?.label}, gửi ngày {dayjs(row.createdAt).format('DD/MM/YYYY')}</span></span>
            <span className="text-right"><strong className="tabular-nums">{formatVnd(row.amount)}</strong><br />{DECISION[row.status]}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export function PointsPage() {
  const { data } = useQuery({ queryKey: ['points'], queryFn: api.points });
  return (
    <>
      <h1 className="font-display text-5xl leading-none">Điểm thưởng</h1>
      <p className="mt-3 max-w-prose">Mỗi 10.000 đ tiền sách được 1 điểm, hạng cao hơn được nhân thêm. Mỗi điểm đổi được 100 đ khi thanh toán.</p>
      {data?.length === 0 && <div className="mt-6"><Empty title="Chưa có lần cộng điểm nào" art="kinh-te" /></div>}
      <ul className="mt-6 divide-y divide-stone-200">
        {data?.map((entry) => (
          <li key={entry.id} className="flex items-center justify-between gap-4 py-3">
            <span>{entry.reason}<br /><span className="text-base text-stone-600 tabular-nums">{dayjs(entry.createdAt).format('HH:mm DD/MM/YYYY')}</span></span>
            <span className={`font-display text-3xl tabular-nums ${entry.delta > 0 ? 'text-la' : 'text-son'}`}>{entry.delta > 0 ? `+${entry.delta}` : entry.delta}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export function SecurityPage() {
  return <div className="max-w-md space-y-14"><h1 className="font-display text-5xl leading-none">Mật khẩu và bảo mật</h1><PasswordForm /><CloseAccount /></div>;
}

function PasswordForm() {
  const renew = useSession((state) => state.renew);
  const { register, handleSubmit, reset, formState } = useForm({ defaultValues: { current: '', next: '' } });
  const change = useMutation({ mutationFn: api.changePassword, onSuccess: ({ token }) => { renew(token); reset(); } });
  return (
    <form onSubmit={handleSubmit((inputs) => change.mutate(inputs))} className="space-y-4">
      <h2 className="font-display text-3xl leading-none">Đổi mật khẩu</h2>
      <Field label="Mật khẩu hiện tại" type="password" autoComplete="current-password" {...register('current', { required: true })} />
      <Field label="Mật khẩu mới" type="password" autoComplete="new-password" error={formState.errors.next?.message} {...register('next', { minLength: { value: 8, message: 'Cần ít nhất 8 ký tự' } })} />
      {change.error && <Notice tone="error">{change.error.message}</Notice>}
      {change.isSuccess && <Notice tone="success">Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất.</Notice>}
      <Button type="submit" disabled={change.isPending}>Đổi mật khẩu</Button>
    </form>
  );
}

function CloseAccount() {
  const signOut = useSession((state) => state.signOut);
  const [password, setPassword] = useState('');
  const close = useMutation({ mutationFn: () => api.closeAccount(password), onSuccess: signOut });
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (window.confirm('Đóng tài khoản và xóa dữ liệu cá nhân? Việc này không hoàn tác được.')) close.mutate(); }} className="space-y-4 border-t border-stone-300 pt-8">
      <h2 className="font-display text-3xl leading-none">Đóng tài khoản</h2>
      <p className="text-stone-700">Địa chỉ, sách yêu thích, điểm thưởng và thông tin liên lạc bị xóa ngay và không khôi phục được.</p>
      <Field label="Nhập mật khẩu để xác nhận" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
      {close.error && <Notice tone="error">{close.error.message}</Notice>}
      <Button type="submit" variant="secondary" disabled={close.isPending} className="!border-red-700 !text-red-800">Đóng tài khoản</Button>
    </form>
  );
}
