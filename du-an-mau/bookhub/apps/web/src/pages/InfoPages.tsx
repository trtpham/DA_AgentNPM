import { FREE_SHIPPING_FROM, RETURN_REASONS, formatVnd, shippingFee } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { Shot } from '../components/Shot';
import { photo } from '../lib/photos';
import { PageHead } from '../components/PageHead';
import { Empty } from '../components/ui';
import { api } from '../lib/api';

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-8">
    <h2 className="font-display text-3xl leading-none">{title}</h2>
    <div className="mt-2 space-y-3 leading-relaxed">{children}</div>
  </section>
);

const fee = (province: string) => formatVnd(shippingFee({ province, grams: 500, amount: 100_000 }));

const POLICIES: Record<string, { title: string; body: ReactNode }> = {
  'giao-hang': {
    title: 'Giao hàng',
    body: (
      <>
        <Section title="Phí và thời gian">
          <table className="w-full text-left">
            <thead><tr className="border-b border-stone-300"><th className="py-2">Nơi nhận</th><th>Phí cơ bản</th><th>Thời gian</th></tr></thead>
            <tbody>
              <tr className="border-b border-stone-200"><td className="py-2">TP. Hồ Chí Minh</td><td>{fee('HCM')}</td><td>1–2 ngày làm việc</td></tr>
              <tr className="border-b border-stone-200"><td className="py-2">Các tỉnh miền Nam</td><td>{fee('CT')}</td><td>2–4 ngày làm việc</td></tr>
              <tr className="border-b border-stone-200"><td className="py-2">Miền Trung, miền Bắc</td><td>{fee('HN')}</td><td>4–7 ngày làm việc</td></tr>
            </tbody>
          </table>
          <p>Đơn từ {formatVnd(FREE_SHIPPING_FROM)} được miễn phí cơ bản. Đơn nặng hơn 1 kg cộng thêm 5.000 đ cho mỗi 500 g.</p>
        </Section>
        <Section title="Khi nhận hàng"><p>Bạn được mở kiện kiểm tra trước khi trả tiền. Nếu sách hỏng hoặc giao sai, hãy từ chối nhận và gọi tổng đài.</p></Section>
      </>
    ),
  },
  'doi-tra': {
    title: 'Đổi trả và hoàn tiền',
    body: (
      <>
        <Section title="Điều kiện"><p>Bạn có 7 ngày kể từ lúc nhận hàng để gửi yêu cầu trả. Mỗi đơn gửi được một yêu cầu, với một trong các lý do: {RETURN_REASONS.map((reason) => reason.label.toLowerCase()).join(', ')}.</p></Section>
        <Section title="Số tiền hoàn"><p>Chúng tôi hoàn đúng số tiền bạn đã trả cho phần sách trả lại, sau khi trừ các khoản giảm giá của đơn. Phí giao được hoàn khi bạn trả cả đơn vì sách hỏng hoặc giao sai.</p></Section>
        <Section title="Cách làm"><p>Mở <Link to="/don-hang" className="text-brand underline">đơn hàng</Link>, chọn "Yêu cầu trả hàng", chọn sách và lý do. Bạn nhận kết quả qua email và mục thông báo.</p></Section>
      </>
    ),
  },
  'bao-mat': {
    title: 'Quyền riêng tư',
    body: (
      <>
        <Section title="Dữ liệu chúng tôi giữ"><p>Họ tên, email, số điện thoại, địa chỉ giao hàng và lịch sử mua hàng. Mật khẩu được lưu ở dạng mã băm, nhân viên không đọc được.</p></Section>
        <Section title="Dữ liệu nằm trên máy bạn"><p>Giỏ hàng, ngôn ngữ và sách vừa xem chỉ lưu trong trình duyệt của bạn.</p></Section>
        <Section title="Xóa dữ liệu"><p>Bạn có thể tự đóng tài khoản ở mục <Link to="/tai-khoan/bao-mat" className="text-brand underline">Mật khẩu và bảo mật</Link>. Địa chỉ, danh sách yêu thích và thông tin liên lạc bị xóa ngay; đơn hàng cũ được giữ lại cho sổ sách kế toán.</p></Section>
      </>
    ),
  },
  'dieu-khoan': {
    title: 'Điều khoản sử dụng',
    body: (
      <>
        <Section title="Đặt hàng"><p>Đơn hàng có hiệu lực khi bạn nhận được thư xác nhận. Giá áp dụng là giá tại thời điểm đặt.</p></Section>
        <Section title="Hủy đơn"><p>Bạn tự hủy được khi đơn còn ở trạng thái "Chờ xác nhận". Sau đó hãy liên hệ tổng đài.</p></Section>
        <Section title="Đánh giá sách"><p>Chỉ người đã nhận sách mới viết được đánh giá. Đánh giá có lời lẽ xúc phạm hoặc quảng cáo sẽ không được hiển thị.</p></Section>
        <Section title="Dự án mẫu"><p>BookHub là phần mềm minh họa. Trang này không bán hàng thật và không thu tiền thật.</p></Section>
      </>
    ),
  },
};

export function PolicyPage() {
  const { name = '' } = useParams();
  const policy = POLICIES[name];
  return (
    <>
    <PageHead plain title={policy?.title ?? 'Chính sách'} />
    <div className="grid gap-10 md:grid-cols-[200px_1fr]">
      <nav aria-label="Chính sách" className="flex flex-wrap gap-x-5 gap-y-2 md:block md:space-y-2">
        {Object.entries(POLICIES).map(([key, { title }]) => <NavLink key={key} to={`/chinh-sach/${key}`} className={({ isActive }) => `block hover:text-brand ${isActive ? 'font-semibold text-brand' : ''}`}>{title}</NavLink>)}
      </nav>
      {policy ? <article className="-mt-8 max-w-prose text-lg">{policy.body}</article> : <Empty title="Không có trang này" />}
    </div>
    </>
  );
}

export function AboutPage() {
  const { data } = useQuery({ queryKey: ['numbers'], queryFn: api.numbers });
  const facts = data && ([[data.books, 'đầu sách trên kệ'], [data.authors, 'tác giả'], [data.pages.toLocaleString('vi'), 'trang nếu đọc hết'], [data.delivered.toLocaleString('vi'), 'cuốn đã giao'], [data.rating?.toFixed(1), `điểm trung bình từ ${data.reviews} đánh giá`]] as const);
  return (
    <>
    <PageHead wide shot="hieu-sach" title="Giới thiệu" lead="Một nhà sách nhỏ, danh mục ngắn, cuốn nào cũng có người trong nhà sách đã đọc." />
    {facts && <dl className="mb-12 flex flex-wrap gap-x-12 gap-y-6">{facts.map(([value, label]) => <div key={label} className="flex flex-col-reverse"><dt>{label}</dt><dd className="font-display text-6xl leading-none text-brand">{value}</dd></div>)}</dl>}
    <div className="grid gap-12 md:grid-cols-[1fr_320px]">
    <article className="-mt-8 max-w-prose text-lg">
      <Section title="Chúng tôi bán gì"><p>BookHub bán sách tiếng Việt: văn học trong nước, văn học dịch, thiếu nhi, lịch sử, khoa học và tin học. Danh mục nhỏ, mỗi cuốn đều do người trong cửa hàng chọn.</p></Section>
      <Section title="Mua ở đâu"><p>Bạn đặt trên trang này và nhận sách ở cả 34 tỉnh, thành. Khách ở gần có thể tới quầy; điểm thưởng tích chung cho cả hai nơi.</p></Section>
      <Section title="Điểm thưởng"><p>Mỗi 10.000 đ tiền sách được 1 điểm, hạng Vàng nhân 1,5 và hạng Kim cương nhân 2. Mỗi điểm đổi được 100 đ, tối đa 30% giá trị đơn.</p></Section>
      <Section title="Về dự án"><p>Đây là phần mềm mẫu dùng để minh họa. Tên sách và tác giả có thật, còn giá, tồn kho, khách hàng và đơn hàng đều là dữ liệu tạo ra.</p></Section>
    </article>
    <div aria-hidden className="hidden content-start gap-3 md:grid">{['tiem-sach', 'be-doc', 'sach-cu'].map((key) => <Shot key={key} picture={photo(key)} className="h-52 w-full rounded-lg" />)}</div>
    </div>
    </>
  );
}

const QUESTIONS: [string, string][] = [
  ['Bao lâu tôi nhận được sách?', 'Trong TP. Hồ Chí Minh từ 1 đến 2 ngày làm việc, các tỉnh miền Nam từ 2 đến 4 ngày, miền Trung và miền Bắc từ 4 đến 7 ngày. Chủ nhật không tính.'],
  ['Tôi có thể đổi địa chỉ sau khi đặt không?', 'Khi đơn còn chờ xác nhận, bạn hủy đơn rồi đặt lại với địa chỉ mới. Khi đơn đã đóng gói, hãy gọi tổng đài.'],
  ['Mua nhiều có được giảm không?', 'Mua từ 5 cuốn cùng một tên sách được giảm 5% cho dòng đó, giảm trước khi áp mã giảm giá.'],
  ['Dùng được mấy mã giảm giá cho một đơn?', 'Một mã cho mỗi đơn. Bạn có thể dùng mã cùng với điểm thưởng.'],
  ['Vì sao tôi chưa thấy hóa đơn?', 'Hóa đơn PDF được tạo sau khi đơn đã thanh toán hoặc bắt đầu đóng gói, thường trong vòng một phút.'],
  ['Tôi quên mật khẩu thì làm sao?', 'Chọn "Quên mật khẩu" ở trang đăng nhập. Liên kết đặt lại có hiệu lực trong 1 giờ và chỉ dùng được một lần.'],
  ['Vì sao đánh giá của tôi chưa hiện?', 'Nhân viên duyệt đánh giá trước khi hiển thị. Sửa đánh giá cũng cần duyệt lại.'],
];

export function FaqPage() {
  return (
    <>
    <PageHead plain title="Câu hỏi thường gặp" lead="Bảy câu khách hỏi nhiều nhất." />
    <div className="mx-auto w-full max-w-3xl">
      <div className="divide-y divide-stone-200 border-y border-stone-200">
        {QUESTIONS.map(([question, answer]) => (
          <details key={question} className="group py-4">
            <summary className="cursor-pointer font-display text-2xl leading-tight marker:text-son hover:text-brand">{question}</summary>
            <p className="mt-2 leading-relaxed text-stone-700">{answer}</p>
          </details>
        ))}
      </div>
      <p className="mt-6">Chưa thấy câu trả lời? <Link to="/lien-he" className="text-brand underline">Gửi thư cho chúng tôi</Link>.</p>
    </div>
    </>
  );
}
