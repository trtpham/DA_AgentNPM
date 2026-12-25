import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Navigate, Outlet, RouterProvider, createBrowserRouter, useLocation } from 'react-router-dom';
import { CrashPage, ErrorScene } from './components/ErrorScene';
import { Layout } from './components/Layout';
import './index.css';
import './lib/i18n';
import { useSession } from './lib/session';
import { AccountLayout, AddressesPage, MyEventsPage, MyQuestionsPage, MyReturnsPage, MyReviewsPage, NoticesPage, OverviewPage, PointsPage, SecurityPage } from './pages/AccountPages';
import { AuthPage } from './pages/AuthPage';
import { AuthorPage, AuthorsPage } from './pages/AuthorsPage';
import { BlindPage } from './pages/BlindPage';
import { BookPage } from './pages/BookPage';
import { CartPage } from './pages/CartPage';
import { Catalog } from './pages/Catalog';
import { CheckoutPage } from './pages/CheckoutPage';
import { CollectionPage, CollectionsPage } from './pages/CollectionPages';
import { CoverPage } from './pages/CoverPage';
import { CreditsPage } from './pages/CreditsPage';
import { ContactPage } from './pages/ContactPage';
import { EventPage, EventsPage } from './pages/EventPages';
import { HomePage } from './pages/HomePage';
import { AboutPage, FaqPage, PolicyPage } from './pages/InfoPages';
import { MyShelfPage } from './pages/MyShelfPage';
import { NewsPage, PostPage } from './pages/NewsPages';
import { OrderPage } from './pages/OrderPage';
import { OrdersPage } from './pages/OrdersPage';
import { ForgotPage, ResetPage, UnsubscribePage, VerifyPage } from './pages/PasswordPages';
import { PaymentPage } from './pages/PaymentPage';
import { PickPage } from './pages/PickPage';
import { PromotionsPage } from './pages/PromotionsPage';
import { RoomPage } from './pages/RoomPage';
import { TrackPage } from './pages/TrackPage';
import { SharedWishesPage, WishlistPage } from './pages/WishlistPage';

function SignedIn() {
  const token = useSession((state) => state.token);
  const { pathname } = useLocation();
  return token ? <Outlet /> : <Navigate to="/dang-nhap" state={{ from: pathname }} replace />;
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <CrashPage />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/sach', element: <Catalog /> },
      { path: '/sach/:slug', element: <BookPage /> },
      { path: '/dao-nha-sach', element: <RoomPage /> },
      { path: '/tac-gia', element: <AuthorsPage /> },
      { path: '/tac-gia/:name', element: <AuthorPage /> },
      { path: '/tu-sach', element: <CollectionsPage /> },
      { path: '/tu-sach/:slug', element: <CollectionPage /> },
      { path: '/chon-sach', element: <PickPage /> },
      { path: '/hen-voi-sach', element: <BlindPage /> },
      { path: '/tu-ve-bia', element: <CoverPage /> },
      { path: '/su-kien', element: <EventsPage /> },
      { path: '/su-kien/:slug', element: <EventPage /> },
      { path: '/yeu-thich/:code', element: <SharedWishesPage /> },
      { path: '/khuyen-mai', element: <PromotionsPage /> },
      { path: '/tin-tuc', element: <NewsPage /> },
      { path: '/tin-tuc/:slug', element: <PostPage /> },
      { path: '/tra-cuu', element: <TrackPage /> },
      { path: '/lien-he', element: <ContactPage /> },
      { path: '/gioi-thieu', element: <AboutPage /> },
      { path: '/hoi-dap', element: <FaqPage /> },
      { path: '/chinh-sach/:name', element: <PolicyPage /> },
      { path: '/gio-hang', element: <CartPage /> },
      { path: '/dang-nhap', element: <AuthPage key="login" mode="login" /> },
      { path: '/dang-ky', element: <AuthPage key="register" mode="register" /> },
      { path: '/quen-mat-khau', element: <ForgotPage /> },
      { path: '/dat-lai-mat-khau', element: <ResetPage /> },
      { path: '/xac-minh', element: <VerifyPage /> },
      { path: '/huy-ban-tin', element: <UnsubscribePage /> },
      {
        element: <SignedIn />,
        children: [
          { path: '/thanh-toan', element: <CheckoutPage /> },
          { path: '/thanh-toan/the/:code', element: <PaymentPage /> },
          { path: '/don-hang/:code', element: <OrderPage /> },
          {
            element: <AccountLayout />,
            children: [
              { path: '/tai-khoan', element: <OverviewPage /> },
              { path: '/tai-khoan/tu-sach', element: <MyShelfPage /> },
              { path: '/tai-khoan/su-kien', element: <MyEventsPage /> },
              { path: '/tai-khoan/cau-hoi', element: <MyQuestionsPage /> },
              { path: '/tai-khoan/dia-chi', element: <AddressesPage /> },
              { path: '/tai-khoan/thong-bao', element: <NoticesPage /> },
              { path: '/tai-khoan/danh-gia', element: <MyReviewsPage /> },
              { path: '/tai-khoan/tra-hang', element: <MyReturnsPage /> },
              { path: '/tai-khoan/diem', element: <PointsPage /> },
              { path: '/tai-khoan/bao-mat', element: <SecurityPage /> },
              { path: '/don-hang', element: <OrdersPage /> },
              { path: '/yeu-thich', element: <WishlistPage /> },
            ],
          },
        ],
      },
      { path: '/nguon-anh', element: <CreditsPage /> },
      { path: '*', element: <ErrorScene kind="mat" /> },
    ],
  },
]);

const client = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: (count, error) => count < 1 && !(typeof error.cause === 'number' && error.cause < 500) } } });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
