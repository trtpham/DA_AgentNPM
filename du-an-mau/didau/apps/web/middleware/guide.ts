export default defineNuxtRouteMiddleware(async (to) => {
  const { user, load } = useSession();
  await load();
  if (!user.value) return navigateTo({ path: '/dang-nhap', query: { ve: to.fullPath } });
  if (!['guide', 'admin'].includes(user.value.role)) return abortNavigation(createError({ statusCode: 403, message: 'Trang này dành cho hướng dẫn viên' }));
});
