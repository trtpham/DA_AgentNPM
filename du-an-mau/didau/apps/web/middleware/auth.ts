export default defineNuxtRouteMiddleware(async (to) => {
  const { user, load } = useSession();
  await load();
  if (!user.value) return navigateTo({ path: '/dang-nhap', query: { ve: to.fullPath } });
});
