/** Trình duyệt chỉ nói chuyện với máy chủ web; máy chủ web chuyển tiếp sang API kèm địa chỉ thật của khách để giới hạn số lần gọi theo từng người. */
export default defineEventHandler((event) => proxyRequest(event, `${useRuntimeConfig(event).apiBase}${event.path}`, { headers: { 'x-forwarded-for': getRequestIP(event) ?? '' } }));
