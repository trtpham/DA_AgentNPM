/** Không có trang này, hay là chưa hỏi được máy chủ: hai chuyện khác nhau, trang lỗi cũng khác nhau. */
export function lostPage(cause: { statusCode?: number } | null | undefined, message: string) {
  const status = cause ? cause.statusCode || 503 : 404;
  const missing = status === 404 || status === 400;
  return createError({ statusCode: missing ? 404 : status, message: missing ? message : errorText(cause), fatal: true });
}
