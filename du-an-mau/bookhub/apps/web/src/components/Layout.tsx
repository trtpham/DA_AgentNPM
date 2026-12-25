import { MOODS, coverTone } from '@bookhub/shared';
import { useMutation, useQuery } from '@tanstack/react-query';
import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { api } from '../lib/api';
import { cartCount, useCart } from '../lib/cart';
import { useOrderUpdates } from '../lib/realtime';
import { useSession } from '../lib/session';
import { useToasts } from '../lib/toast';
import { CartDrop } from './CartDrop';
import { ChatBox } from './ChatBox';
import { Icon } from './Icon';
import { Motif } from './Motif';
import { QuickView } from './QuickView';
import { SearchBox } from './SearchBox';
import { Toasts } from './Toasts';

const link = ({ isActive }: { isActive: boolean }) => `border-b-4 py-1.5 font-display text-xl leading-none whitespace-nowrap hover:border-hoe ${isActive ? 'border-son' : 'border-transparent'}`;
const tool = ({ isActive }: { isActive: boolean }) => `relative flex items-center gap-2 font-display text-xl leading-none hover:text-son ${isActive ? 'text-son' : ''}`;

const MENU = [
  ['/tu-sach', 'Tủ sách'],
  ['/chon-sach', 'Chọn giúp tôi'],
  ['/tac-gia', 'Tác giả'],
  ['/su-kien', 'Sự kiện'],
  ['/khuyen-mai', 'Khuyến mãi'],
  ['/tin-tuc', 'Tin tức'],
] as const;

export const useSettings = () => useQuery({ queryKey: ['settings'], queryFn: api.settings, staleTime: 5 * 60_000 });

/** Đổi số thì nảy một nhịp: `key` mới khiến phần tử được dựng lại. */
const Badge = ({ count }: { count: number }) => (count > 0 ? <span key={count} className="bump absolute -top-2.5 left-3.5 grid h-5 min-w-5 place-items-center rounded-full bg-son px-1 text-base leading-none text-white tabular-nums">{count}</span> : null);

function Bell() {
  const { data } = useQuery({ queryKey: ['notices', 1], queryFn: () => api.notices(1) });
  return (
    <NavLink to="/tai-khoan/thong-bao" aria-label={`Thông báo, ${data?.unread ?? 0} chưa đọc`} className={tool}>
      <Icon name="bell" />
      <Badge count={data?.unread ?? 0} />
    </NavLink>
  );
}

/** Bảng chọn sách: thể loại có hình, tâm trạng, và cửa vào nhà sách 3D. */
function BookMenu({ onClose }: { onClose(): void }) {
  const { t } = useTranslation();
  const { data } = useQuery({ queryKey: ['categories'], queryFn: api.categories, staleTime: Infinity });
  return (
    <div id="bang-sach" className="absolute inset-x-0 top-full z-20 border-t border-stone-200 bg-white shadow-xl" onClick={(event) => (event.target as Element).closest('a') && onClose()}>
      <div className="mx-auto grid max-w-6xl gap-x-10 gap-y-6 px-4 py-6 md:grid-cols-[1fr_190px_240px]">
        <div>
          <p className="text-stone-600">{t('Theo thể loại')}</p>
          <ul className="mt-2 grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-3">
            {data?.map((category) => (
              <li key={category.id}>
                <Link to={`/sach?the-loai=${category.slug}`} className="group flex items-center gap-3 py-0.5">
                  <Motif category={category.slug} className="size-11 shrink-0 rounded-full" />
                  <span className="leading-tight"><span className="block font-display text-xl leading-none group-hover:underline">{category.name}</span><span className="text-sm text-stone-600">{category.count} cuốn</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-stone-600">{t('Theo tâm trạng')}</p>
          <ul className="mt-2 space-y-1.5">{MOODS.map((mood) => <li key={mood.value}><Link to={`/sach?hop=${mood.value}`} className="font-display text-xl leading-none hover:underline">{t(mood.label)}</Link></li>)}</ul>
        </div>
        <Link to="/dao-nha-sach" className="group relative flex min-h-36 flex-col justify-end overflow-hidden rounded-lg bg-brand p-4 text-white">
          <span aria-hidden className="absolute inset-x-4 top-4 flex items-end justify-center gap-[3px]">{['Số đỏ', 'Mắt biếc', 'Vũ trụ', 'Mã sạch', 'Suy tưởng'].map((title, index) => <span key={title} className="spine" style={{ width: 20 + (index % 3) * 6, height: 62 + (index % 2) * 10, '--ground': coverTone(title).ground } as CSSProperties} />)}</span>
          <span className="font-display text-2xl leading-none group-hover:underline">{t('Dạo nhà sách 3D')}</span>
        </Link>
      </div>
    </div>
  );
}

function Header() {
  const { t, i18n } = useTranslation();
  const user = useSession((state) => state.user);
  const count = useCart(cartCount);
  const { data: settings } = useSettings();
  const { pathname, search } = useLocation();
  const [open, setOpen] = useState(false);
  const [books, setBooks] = useState(false);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    setOpen(false);
    setBooks(false);
  }, [pathname, search]);
  useEffect(() => {
    // các trang cao trọn màn hình cần biết đầu trang cao bao nhiêu
    const watch = new ResizeObserver(([entry]) => document.documentElement.style.setProperty('--header', `${Math.round(entry!.borderBoxSize[0]!.blockSize)}px`));
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, []);
  return (
    <header ref={root} onKeyDown={(event) => event.key === 'Escape' && setBooks(false)} onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && event.relatedTarget && setBooks(false)} className="sticky top-0 z-30 bg-white shadow-[0_2px_0_var(--color-brand)]">
      <div className="bg-brand text-base text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-x-6 px-4 py-1.5 md:justify-between">
          <p className="text-center">{settings?.announcement}</p>
          <p className="hidden shrink-0 gap-5 md:flex">
            <Link to="/tra-cuu" className="hover:underline">{t('Tra cứu đơn')}</Link>
            <Link to="/lien-he" className="hover:underline">{t('Liên hệ')}</Link>
            <button type="button" onClick={() => i18n.changeLanguage(i18n.language === 'vi' ? 'en' : 'vi')} className="hover:underline">{i18n.language === 'vi' ? 'English' : 'Tiếng Việt'}</button>
          </p>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 pt-3.5 pb-2.5">
        <Link to="/" className="flex items-center gap-2 font-display text-4xl leading-none font-bold text-brand">
          <img src="/favicon.svg" alt="" className="size-9" />
          BookHub
        </Link>
        <div className="order-last w-full md:order-none md:w-auto md:flex-1"><SearchBox /></div>
        <nav aria-label="Tài khoản" className="ml-auto flex flex-wrap items-center gap-5">
          <NavLink to="/gio-hang" id="cart-link" aria-label={`${t('Giỏ hàng')}, ${count} cuốn`} className={tool}>
            <Icon name="cart" />
            <Badge count={count} />
          </NavLink>
          {user ? (
            <>
              <NavLink to="/tai-khoan/tu-sach" aria-label={t('Tủ sách của tôi')} title={t('Tủ sách của tôi')} className={tool}><Icon name="book" /></NavLink>
              <Bell />
              <NavLink to="/tai-khoan" end className={tool}><Icon name="user" /><span className="sr-only sm:not-sr-only">{user.name}</span></NavLink>
            </>
          ) : (
            <NavLink to="/dang-nhap" className={tool}><Icon name="user" /><span className="sr-only sm:not-sr-only">{t('Đăng nhập')}</span></NavLink>
          )}
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} aria-label="Mục lục" className="md:hidden"><Icon name="menu" /></button>
        </nav>
      </div>
      <nav aria-label="Chính" className={`mx-auto max-w-6xl items-center gap-x-6 px-4 pb-2 md:flex ${open ? 'grid grid-cols-2 gap-y-2' : 'hidden'}`}>
        <button type="button" aria-expanded={books} aria-controls="bang-sach" onClick={() => setBooks(!books)} className={`flex items-center gap-1.5 ${link({ isActive: pathname.startsWith('/sach') })}`}>{t('Sách')}<span aria-hidden className={`mt-0.5 size-2 rotate-45 border-r-2 border-b-2 border-current transition-transform ${books ? '-rotate-135' : ''}`} /></button>
        <NavLink to="/dao-nha-sach" className={link}>{t('Dạo nhà sách 3D')}</NavLink>
        {MENU.map(([to, label]) => <NavLink key={to} to={to} className={link}>{t(label)}</NavLink>)}
        <NavLink to="/tra-cuu" className={(state) => `md:hidden ${link(state)}`}>{t('Tra cứu đơn')}</NavLink>
        <NavLink to="/lien-he" className={(state) => `md:hidden ${link(state)}`}>{t('Liên hệ')}</NavLink>
        <button type="button" onClick={() => i18n.changeLanguage(i18n.language === 'vi' ? 'en' : 'vi')} className="justify-self-start py-1.5 text-stone-600 md:hidden">{i18n.language === 'vi' ? 'English' : 'Tiếng Việt'}</button>
      </nav>
      {books && <BookMenu onClose={() => setBooks(false)} />}
    </header>
  );
}

function Newsletter() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const subscribe = useMutation({ mutationFn: () => api.subscribe(email), onSuccess: () => setEmail('') });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    subscribe.mutate();
  };
  return (
    <form onSubmit={submit}>
      <label className="block">
        <span className="font-display text-2xl leading-none text-white">{t('Nhận thư sách mới, mỗi tháng một lần')}</span>
        <span className="mt-2 flex">
          <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder={t('Email của bạn')} className="min-w-0 flex-1 rounded-l-full bg-white px-4 py-2 text-ink" />
          <button type="submit" disabled={subscribe.isPending} className="rounded-r-full bg-hoe px-5 font-display text-xl text-ink hover:brightness-95">{t('Đăng ký')}</button>
        </span>
      </label>
      {(subscribe.data || subscribe.error) && <p role="status" className="mt-2 text-sm">{subscribe.data?.message ?? subscribe.error?.message}</p>}
    </form>
  );
}

const LINKS = [
  ['Sách', [['/dao-nha-sach', 'Dạo nhà sách 3D'], ['/tu-sach', 'Tủ sách theo chủ đề'], ['/chon-sach', 'Chọn giúp tôi'], ['/hen-voi-sach', 'Hẹn với sách giấu mặt'], ['/tu-ve-bia', 'Tự vẽ bìa sách'], ['/tac-gia', 'Tác giả'], ['/su-kien', 'Sự kiện']]],
  ['Hỗ trợ', [['/tra-cuu', 'Tra cứu đơn hàng'], ['/hoi-dap', 'Câu hỏi thường gặp'], ['/chinh-sach/giao-hang', 'Giao hàng'], ['/chinh-sach/doi-tra', 'Đổi trả và hoàn tiền'], ['/lien-he', 'Liên hệ']]],
  ['BookHub', [['/gioi-thieu', 'Giới thiệu'], ['/tin-tuc', 'Tin tức'], ['/chinh-sach/bao-mat', 'Quyền riêng tư'], ['/chinh-sach/dieu-khoan', 'Điều khoản sử dụng'], ['/nguon-anh', 'Nguồn ảnh']]],
] as const;

const scallop = "<svg xmlns='http://www.w3.org/2000/svg' width='80' height='40'><rect width='80' height='40' fill='#f4f6f4'/><g><circle cx='0' cy='42' r='40' fill='#12332f'/><circle cx='80' cy='42' r='40' fill='#12332f'/><circle cx='40' cy='42' r='38' fill='#7fa698'/><circle cx='40' cy='42' r='29' fill='#12332f'/><circle cx='40' cy='42' r='20' fill='#dca541'/><circle cx='40' cy='42' r='11' fill='#12332f'/></g></svg>";
const WAVES = `url("data:image/svg+xml,${encodeURIComponent(scallop)}") repeat-x center bottom`;

function Footer() {
  const { t } = useTranslation();
  const { data } = useSettings();
  return (
    <footer className="bg-brand-dark text-stone-200">
      <div aria-hidden className="h-10" style={{ background: WAVES }} />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 md:grid-cols-[1.25fr_1fr_1fr_1fr_1.45fr]">
        <address className="not-italic">
          <p className="font-display text-4xl leading-none text-white">BookHub</p>
          <p className="mt-3">{data?.address}</p>
          <p className="mt-1">Tổng đài {data?.hotline}</p>
          <p className="mt-1">{data?.email}</p>
          <p className="mt-1">{data?.hours}</p>
        </address>
        {LINKS.map(([title, items]) => (
          <nav key={title} aria-label={title}>
            <p className="font-display text-2xl leading-none text-white">{t(title)}</p>
            <ul className="mt-3 space-y-1.5">{items.map(([to, label]) => <li key={to}><Link to={to} className="hover:text-white hover:underline">{t(label)}</Link></li>)}</ul>
          </nav>
        ))}
        <Newsletter />
      </div>
      <p className="border-t border-white/20 px-4 pt-5 pb-20 text-center text-base">{t('Sách hay, giao tận nơi trên cả 34 tỉnh, thành.')} Dự án mẫu, không bán hàng thật.</p>
    </footer>
  );
}

export function Layout() {
  useOrderUpdates();
  useEffect(() => {
    void useCart.getState().renew().then((gone) => gone > 0 && useToasts.getState().show(`${gone} cuốn trong giỏ không còn bán nên đã được bỏ ra.`));
  }, []);
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isRoom = pathname === '/dao-nha-sach';
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className={isHome ? 'flex-1' : `page flex-1 ${isRoom ? '' : 'pb-20'}`}>
        <Outlet />
      </main>
      {!isRoom && <Footer />}
      <QuickView />
      <Toasts />
      <CartDrop />
      <ChatBox />
      {/* tải lại trang thì khóa luôn là "default"; dùng đường dẫn để trang này không nhận vị trí cuộn của trang khác */}
      <ScrollRestoration getKey={(location) => (location.key === 'default' ? location.pathname : location.key)} />
    </div>
  );
}
