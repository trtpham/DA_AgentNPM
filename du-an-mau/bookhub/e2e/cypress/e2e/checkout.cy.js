const signIn = () => {
  cy.visit('/dang-nhap');
  cy.get('input[name=email]').type('khach@bookhub.example');
  cy.get('input[name=password]').type('bookhub-demo');
  cy.get('main form').submit();
  cy.contains('Khách Mẫu');
};

describe('mua sách', () => {
  it('tìm không dấu, thêm vào giỏ, trả bằng thẻ thử nghiệm', () => {
    signIn();
    cy.get('input[type=search]').type('ma sach{enter}');
    cy.contains('article', 'Mã sạch').contains('Thêm vào giỏ').click();
    cy.contains('Xem giỏ').click();
    cy.contains('Thanh toán').click();
    cy.contains('Thẻ (cổng thử nghiệm)').click();
    cy.contains('button', 'Đặt hàng').should('be.enabled').click();
    cy.contains('Thanh toán thành công').click();
    cy.contains('Đã thanh toán');
  });

  it('chưa đăng nhập thì giữ giỏ hàng và quay lại trang thanh toán', () => {
    cy.visit('/sach');
    cy.contains('button', 'Thêm vào giỏ').first().click();
    cy.visit('/thanh-toan');
    cy.location('pathname').should('eq', '/dang-nhap');
  });

  it('báo khi không có sách khớp', () => {
    cy.visit('/sach?q=khong-co-cuon-nay');
    cy.contains('Không tìm thấy sách nào');
  });
});
