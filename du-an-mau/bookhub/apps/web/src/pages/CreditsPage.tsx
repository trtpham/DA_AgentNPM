import { PageHead } from '../components/PageHead';
import { photo } from '../lib/photos';
import { PHOTOS } from '../lib/photos-data';
import { useTitle } from '../lib/useTitle';

export function CreditsPage() {
  useTitle('Nguồn ảnh');
  return (
    <>
      <PageHead plain title="Nguồn ảnh" lead="Ảnh chụp trên trang lấy từ Wikimedia Commons theo giấy phép tự do, đã thu nhỏ và cắt cho vừa khung. Bìa sách và tranh khắc do dự án tự vẽ." />
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(PHOTOS).map(([key, row]) => row && (
          <li key={key} className="flex gap-4">
            <img src={photo(key)!.small} alt={row.alt} loading="lazy" className="h-24 w-32 shrink-0 rounded object-cover" />
            <p className="min-w-0 text-base leading-snug"><a href={row.page} target="_blank" rel="noreferrer" className="break-words underline underline-offset-4">{row.alt}</a><br />{row.artist || 'Không ghi tên'}<br />{row.licenseUrl ? <a href={row.licenseUrl} target="_blank" rel="noreferrer" className="text-stone-600 underline underline-offset-4">{row.license}</a> : row.license}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
