/** Câu hỏi thường gặp, dùng chung cho trang Hỏi đáp và ô tìm nhanh. */
export const FAQ: [group: string, items: [question: string, answer: string][]][] = [
  ['Đặt chỗ', [
    ['Giữ chỗ 15 phút nghĩa là gì?', 'Khi bạn bấm Giữ chỗ, chỗ được trừ khỏi chuyến ngay. Bạn có 15 phút để điền danh sách khách và trả tiền. Hết giờ mà chưa trả, chỗ tự trả lại.'],
    ['Hết chỗ nhưng tôi vẫn muốn đi?', 'Bấm Vào hàng chờ ở ngày bạn muốn. Có người trả chỗ, chúng tôi báo theo thứ tự vào hàng.'],
    ['Chuyến chưa đủ khách thì sao?', 'Trước ngày đi 3 ngày nếu vẫn thiếu, chuyến bị hủy và bạn nhận lại toàn bộ tiền đã trả. Chuyến ghi “Chắc chắn đi” thì đã đủ khách.'],
    ['Đoàn đông có được đi riêng không?', 'Được. Vào Đoàn riêng, ghi nơi muốn đi và số khách. Chúng tôi báo giá trong một ngày làm việc, bạn nhận hoặc từ chối ngay trên trang.'],
  ]],
  ['Tiền và hoàn tiền', [
    ['Đặt cọc bao nhiêu?', 'Đặt cọc 30%, phần còn lại trả trước ngày đi 7 ngày. Chuyến khởi hành trong vòng 8 ngày thì trả đủ một lần.'],
    ['Hủy chuyến mất bao nhiêu?', 'Tùy số ngày còn lại: trước 20 ngày mất 10%, trước 10 ngày 30%, trước 5 ngày 50%, trước 2 ngày 75%, sát ngày thì mất toàn bộ. Trang mỗi tour tính sẵn cho đúng ngày bạn chọn.'],
    ['Đi Đâu hủy chuyến thì tôi được gì?', 'Bạn nhận lại 100% số đã trả, kể cả khi hủy vì thời tiết.'],
    ['Mã ưu đãi dùng cùng giảm giá đặt sớm được không?', 'Được. Đặt sớm và đi đông không cộng dồn với nhau, nhưng mã ưu đãi thì trừ thêm sau đó.'],
  ]],
  ['Khách đi cùng', [
    ['Tôi cần mang giấy tờ gì?', 'Người lớn mang CCCD bản gốc. Trẻ em mang giấy khai sinh bản sao hoặc căn cước nếu có.'],
    ['Trẻ em tính tuổi thế nào?', 'Tính đến ngày khởi hành, không phải ngày đặt. Trẻ 5 đến 11 tuổi trả 75%, dưới 5 tuổi miễn phí và ngồi cùng người lớn.'],
    ['Tôi đi một mình, có phải trả thêm tiền phòng không?', 'Bạn được ghép phòng với khách cùng giới. Nếu muốn ở riêng, chọn thêm Phòng đơn khi đặt.'],
    ['Tôi đổi tên khách được không?', 'Được, đến trước ngày đi 2 ngày. Mở chuyến trong mục Chuyến đi rồi bấm Sửa danh sách khách.'],
  ]],
  ['Trước ngày đi', [
    ['Vé của tôi ở đâu?', 'Sau khi trả đủ, vào mục Chuyến đi, mở chuyến và bấm Tải vé PDF. Vé có mã QR để hướng dẫn viên quét ở điểm đón.'],
    ['Tôi đổi ngày đi được không?', 'Được một lần, miễn phí, báo trước ít nhất 10 ngày. Mở chuyến rồi bấm Đổi ngày đi, hệ thống tính lại giá theo chuyến mới.'],
    ['Khi nào tôi biết ai dẫn đoàn?', 'Khi chuyến đủ khách, chúng tôi phân công người dẫn. Tên và số điện thoại hiện trong trang chuyến đi của bạn.'],
    ['Tôi đến điểm đón trễ thì sao?', 'Gọi ngay cho người dẫn đoàn. Xe chờ tối đa 15 phút, sau đó bạn tự đi tới điểm dừng tiếp theo.'],
    ['Được mang bao nhiêu hành lý?', 'Một ba lô hoặc vali dưới 15 kg và một túi nhỏ. Chuyến có máy bay thì hành lý xách tay 7 kg, muốn ký gửi bạn báo trước 5 ngày.'],
    ['Có xe đón tận nhà không?', 'Không. Mỗi thành phố có một điểm đón cố định để cả đoàn đi đúng giờ. Có thể gửi xe máy gần đó, phí tự trả.'],
  ]],
  ['Trên đường đi', [
    ['Tôi ăn chay hoặc dị ứng thì sao?', 'Ghi vào ô ghi chú của từng khách khi điền danh sách. Người dẫn đoàn đọc trước và báo cho nhà bếp ở từng điểm dừng.'],
    ['Có phải đưa tiền boa không?', 'Không bắt buộc. Nếu bạn muốn cảm ơn tài xế hoặc người dẫn thì tùy ý.'],
    ['Tôi muốn tách đoàn nửa ngày được không?', 'Được, báo người dẫn trước một buổi và để lại số điện thoại. Vé tham quan của buổi đó không hoàn lại.'],
    ['Có mang theo thú cưng được không?', 'Rất tiếc là chưa. Nhiều nhà dân và tàu không nhận thú nhỏ.'],
  ]],
  ['An toàn và sức khỏe', [
    ['Bảo hiểm gồm những gì?', 'Mỗi khách có bảo hiểm du lịch trong nước, mức tối đa 50 triệu đồng một vụ cho tai nạn và cấp cứu. Bệnh có sẵn không nằm trong phạm vi.'],
    ['Có người bị ốm giữa chuyến thì xử lý ra sao?', 'Người dẫn có túi sơ cứu và danh sách cơ sở y tế gần nhất. Nếu phải nhập viện, một người của chúng tôi ở lại cùng bạn.'],
    ['Người lớn tuổi hoặc có bệnh nền đi được không?', 'Xem mục Sức lực ở trang tour, có ghi số ki lô mét đi bộ và số bậc thang. Có bệnh tim hoặc mới mổ thì nên hỏi bác sĩ và nhắn cho chúng tôi trước.'],
    ['Phụ nữ mang thai có đi được không?', 'Từ tháng thứ tư tới tháng thứ bảy, với các tour ghi Nhẹ nhàng và không đi tàu cao tốc. Mang theo sổ khám.'],
  ]],
  ['Thanh toán và hóa đơn', [
    ['Trả tiền bằng cách nào?', 'Qua cổng thanh toán của trang: thẻ hoặc chuyển khoản. Bạn có biên nhận ngay trong mục Chuyến đi.'],
    ['Công ty tôi cần hóa đơn thì sao?', 'Nhắn mã số thuế và tên công ty trong mục Nhắn tin trước ngày đi. Hóa đơn gửi qua email trong 3 ngày sau khi chuyến kết thúc.'],
    ['Tiền hoàn bao lâu thì về?', 'Từ 3 tới 7 ngày làm việc, về đúng thẻ hoặc tài khoản đã trả.'],
  ]],
];
