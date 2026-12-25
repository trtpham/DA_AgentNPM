import { can } from '@didau/rules';

export default defineNuxtRouteMiddleware(async (to) => {
  const { user, load } = useSession();
  await load();
  if (!user.value) return navigateTo({ path: '/dang-nhap', query: { ve: to.fullPath } });
  if (!can(user.value.role, 'report:read')) return abortNavigation(createError({ statusCode: 403, message: 'Trang này dành cho bộ phận điều hành' }));
});
