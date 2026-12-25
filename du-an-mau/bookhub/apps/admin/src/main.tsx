import { AuditOutlined, CalendarOutlined, CommentOutlined, EditOutlined, ExportOutlined, FolderOpenOutlined, QuestionCircleOutlined, BankOutlined, BarChartOutlined, BookOutlined, CalculatorOutlined, DashboardOutlined, FileTextOutlined, GiftOutlined, ImportOutlined, InboxOutlined, MailOutlined, RollbackOutlined, SettingOutlined, ShoppingOutlined, StarOutlined, TagsOutlined, TeamOutlined } from '@ant-design/icons';
import { can } from '@bookhub/shared';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { App as AntApp, Badge, Button, ConfigProvider, Flex, Layout, Menu } from 'antd';
import vi from 'antd/locale/vi_VN';
import { type ReactNode, StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { FindBox } from './components/FindBox';
import './index.css';
import { get, session } from './lib/api';
import { Audit } from './pages/Audit';
import { Authors } from './pages/Authors';
import { Books } from './pages/Books';
import { Chats } from './pages/Chats';
import { Categories } from './pages/Categories';
import { Collections } from './pages/Collections';
import { Counter } from './pages/Counter';
import { Coupons } from './pages/Coupons';
import { Dashboard } from './pages/Dashboard';
import { Events } from './pages/Events';
import { Inventory } from './pages/Inventory';
import { Login } from './pages/Login';
import { Messages } from './pages/Messages';
import { Orders } from './pages/Orders';
import { People } from './pages/People';
import { Posts } from './pages/Posts';
import { Purchases } from './pages/Purchases';
import { Questions } from './pages/Questions';
import { Reports } from './pages/Reports';
import { Returns } from './pages/Returns';
import { Reviews } from './pages/Reviews';
import { Settings } from './pages/Settings';
import { Suppliers } from './pages/Suppliers';

interface Todo {
  orders: number;
  returns: number;
  reviews: number;
  messages: number;
  chats: number;
  questions: number;
}

interface PageEntry {
  path: string;
  label: string;
  icon: ReactNode;
  permission: string;
  /** Tên bộ đếm việc chờ, nếu mục này có. */
  todo?: keyof Todo;
  element: ReactNode;
}

const GROUPS: { label: string; pages: PageEntry[] }[] = [
  {
    label: 'Bán hàng',
    pages: [
      { path: '/', label: 'Tổng quan', icon: <DashboardOutlined />, permission: 'order:read', element: <Dashboard /> },
      { path: '/don-hang', label: 'Đơn hàng', icon: <ShoppingOutlined />, permission: 'order:read', todo: 'orders', element: <Orders /> },
      { path: '/quay', label: 'Bán tại quầy', icon: <CalculatorOutlined />, permission: 'order:update', element: <Counter /> },
      { path: '/tra-hang', label: 'Trả hàng', icon: <RollbackOutlined />, permission: 'return:handle', todo: 'returns', element: <Returns /> },
      { path: '/ma-giam-gia', label: 'Mã giảm giá', icon: <GiftOutlined />, permission: 'coupon:write', element: <Coupons /> },
      { path: '/bao-cao', label: 'Báo cáo', icon: <BarChartOutlined />, permission: 'report:read', element: <Reports /> },
    ],
  },
  {
    label: 'Kho sách',
    pages: [
      { path: '/sach', label: 'Sách', icon: <BookOutlined />, permission: 'book:write', element: <Books /> },
      { path: '/the-loai', label: 'Thể loại', icon: <TagsOutlined />, permission: 'book:write', element: <Categories /> },
      { path: '/tac-gia', label: 'Tác giả', icon: <EditOutlined />, permission: 'book:write', element: <Authors /> },
      { path: '/kho', label: 'Tồn kho', icon: <InboxOutlined />, permission: 'stock:adjust', element: <Inventory /> },
      { path: '/phieu-nhap', label: 'Phiếu nhập', icon: <ImportOutlined />, permission: 'stock:adjust', element: <Purchases /> },
      { path: '/nha-cung-cap', label: 'Nhà cung cấp', icon: <BankOutlined />, permission: 'stock:adjust', element: <Suppliers /> },
    ],
  },
  {
    label: 'Khách hàng',
    pages: [
      { path: '/tro-chuyen', label: 'Trò chuyện', icon: <CommentOutlined />, permission: 'content:write', todo: 'chats', element: <Chats /> },
      { path: '/hop-thu', label: 'Hộp thư', icon: <MailOutlined />, permission: 'content:write', todo: 'messages', element: <Messages /> },
      { path: '/danh-gia', label: 'Đánh giá', icon: <StarOutlined />, permission: 'review:moderate', todo: 'reviews', element: <Reviews /> },
      { path: '/hoi-dap', label: 'Hỏi đáp', icon: <QuestionCircleOutlined />, permission: 'content:write', todo: 'questions', element: <Questions /> },
    ],
  },
  {
    label: 'Nội dung',
    pages: [
      { path: '/tu-sach', label: 'Tủ sách chủ đề', icon: <FolderOpenOutlined />, permission: 'content:write', element: <Collections /> },
      { path: '/su-kien', label: 'Sự kiện', icon: <CalendarOutlined />, permission: 'content:write', element: <Events /> },
      { path: '/tin-tuc', label: 'Tin tức', icon: <FileTextOutlined />, permission: 'content:write', element: <Posts /> },
    ],
  },
  {
    label: 'Hệ thống',
    pages: [
      { path: '/nguoi-dung', label: 'Người dùng', icon: <TeamOutlined />, permission: 'staff:manage', element: <People /> },
      { path: '/nhat-ky', label: 'Nhật ký', icon: <AuditOutlined />, permission: 'staff:manage', element: <Audit /> },
      { path: '/cai-dat', label: 'Cài đặt', icon: <SettingOutlined />, permission: 'order:read', element: <Settings /> },
    ],
  },
];

function Shell({ onSignOut }: { onSignOut(): void }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = session.user!;
  const { data: todo } = useQuery({ queryKey: ['todo'], queryFn: () => get<Todo>('/admin/dashboard/todo'), refetchInterval: 5_000 });
  const groups = GROUPS.map((group) => ({ ...group, pages: group.pages.filter((page) => can(user.role, page.permission)) })).filter((group) => group.pages.length);
  const allowed = groups.flatMap((group) => group.pages);
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Sider breakpoint="lg" collapsedWidth={64} width={222} style={{ position: 'sticky', top: 0, height: '100vh', overflowY: 'auto' }}>
        <div className="brand"><img src="/favicon.svg" alt="" />BookHub</div>
        <Menu mode="inline" theme="dark" selectedKeys={[pathname]} onClick={({ key }) => navigate(key)} items={groups.map(({ label, pages }) => ({ type: 'group' as const, label, children: pages.map((page) => ({ key: page.path, label: <Flex justify="space-between" align="center">{page.label}{page.todo && Boolean(todo?.[page.todo]) && <Badge count={todo![page.todo]} color="#b5412d" style={{ boxShadow: 'none' }} />}</Flex>, icon: page.icon })) }))} style={{ border: 0 }} />
      </Layout.Sider>
      <Layout>
        <Layout.Header className="topbar">
          <Flex justify="space-between" align="center" gap="middle" style={{ height: '100%' }}>
            <FindBox pages={allowed.map(({ path, label }) => ({ path, label }))} />
            <Flex align="center" gap="middle" style={{ whiteSpace: 'nowrap' }}>
            <Button type="link" href="/" target="_blank" icon={<ExportOutlined />}>Xem trang khách</Button>
            <span className="who">{user.name}</span>
            <Button onClick={onSignOut}>Đăng xuất</Button>
            </Flex>
          </Flex>
        </Layout.Header>
        <Layout.Content style={{ padding: 24 }}>
          <Routes>
            {allowed.map(({ path, element }) => <Route key={path} path={path} element={element} />)}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout.Content>
      </Layout>
    </Layout>
  );
}

const client = new QueryClient({ defaultOptions: { queries: { staleTime: 5_000, retry: 1 } } });

function Root() {
  const [signedIn, setSignedIn] = useState(Boolean(session.token));
  const signOut = () => {
    session.close();
    client.clear();
    setSignedIn(false);
  };
  return signedIn ? <Shell onSignOut={signOut} /> : <Login onSignedIn={() => setSignedIn(true)} />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider locale={vi} theme={{ token: { colorPrimary: '#1f4f4a', colorSuccess: '#3f7a54', colorError: '#b5412d', colorWarning: '#c98a1b', borderRadius: 6, colorLink: '#1f4f4a', colorBgLayout: '#eef2ef', fontSize: 14.5, colorText: '#1d211f', colorTextSecondary: '#505c56' }, components: { Table: { headerBg: '#e3eae6', headerColor: '#282f2c', headerSplitColor: 'transparent', rowHoverBg: '#fdf4dd' }, Card: { headerFontSize: 22 }, Layout: { siderBg: '#12332f' }, Menu: { itemHeight: 33, itemMarginBlock: 1, darkItemBg: '#12332f', darkItemSelectedBg: '#dca541', darkItemSelectedColor: '#1d211f', darkItemColor: '#dce3df', darkGroupTitleColor: '#93b5a8' } } }}>
      <AntApp>
        <QueryClientProvider client={client}>
          <BrowserRouter basename="/quan-tri">
            <Root />
          </BrowserRouter>
        </QueryClientProvider>
      </AntApp>
    </ConfigProvider>
  </StrictMode>,
);
