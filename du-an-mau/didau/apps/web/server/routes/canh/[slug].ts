import { plain, sceneFor, sceneSvg } from '@didau/rules';

/** Tranh phong cảnh vẽ theo tên nên không cần kho ảnh. ?lop= lấy riêng một lớp cho bìa có chiều sâu, ?song=1 thêm chuyển động. */
export default defineEventHandler((event) => {
  const slug = String(getRouterParam(event, 'slug')).replace(/\.svg$/, '').slice(0, 120);
  const query = getQuery(event);
  const layer = /^[0-4]$/.test(String(query.lop)) ? Number(query.lop) : null;
  const text = plain(slug);
  setResponseHeaders(event, { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=86400', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'" });
  return sceneSvg(sceneFor(text), slug, { layer, live: query.song === '1' });
});
