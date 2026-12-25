import { expect, test } from '@playwright/test';

test('khách tìm tour, giữ chỗ và đặt cọc', async ({ page }) => {
  await page.goto('/tour?khach=2');
  await page.locator('article h3 a').first().click();
  await expect(page.getByRole('heading', { name: 'Chọn ngày đi' })).toBeVisible();
  await page.locator('.chuyen label').last().click();
  await expect(page.getByText('Tổng cộng')).toBeVisible();
  await page.getByRole('button', { name: 'Giữ chỗ 15 phút' }).click();

  await page.getByRole('link', { name: 'Tạo tài khoản' }).click();
  await page.getByLabel('Họ tên').fill('Lê Thử Nghiệm');
  await page.getByLabel('Điện thoại').fill('0912345678');
  await page.getByLabel('Email').fill(`thu${Date.now()}@didau.example`);
  await page.getByLabel(/Mật khẩu/).fill('mat-khau-thu-nghiem');
  await page.getByRole('button', { name: 'Tạo tài khoản' }).click();

  await page.locator('.chuyen label').last().click();
  await expect(page.getByText('Tổng cộng')).toBeVisible();
  await page.getByRole('button', { name: 'Giữ chỗ 15 phút' }).click();
  await expect(page.getByRole('heading', { name: 'Danh sách khách' })).toBeVisible();
  for (const [index, name] of ['Lê Thử Nghiệm', 'Trần Bạn Đi'].entries()) {
    const form = page.locator('fieldset').nth(index);
    await form.getByLabel('Họ tên như giấy tờ').fill(name);
    await form.getByLabel('Ngày sinh').fill('1995-03-12');
    await form.getByLabel('Số CCCD').fill(`07919500123${index}`);
  }
  await page.getByRole('button', { name: 'Tới bước thanh toán' }).click();
  await page.getByRole('button', { name: 'Xác nhận thanh toán' }).click();
  await expect(page.getByText('Chỗ đã là của bạn')).toBeVisible();
});

test('khách không vào được khu điều hành', async ({ page }) => {
  await page.goto('/dieu-hanh');
  await expect(page).toHaveURL(/dang-nhap/);
});
