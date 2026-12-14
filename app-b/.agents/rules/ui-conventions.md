---
trigger: glob
globs: "**/src/**/*.jsx, **/src/**/*.css, **/index.html"
description: Quy ước giao diện người dùng (màu #b3121b, 3 màn hình, thẻ card, DD/MM/YYYY, tiếng Việt) áp dụng khi chỉnh sửa mã giao diện frontend.
---
# Quy ước giao diện Đặt phòng họp

Tham chiếu thiết kế tại [rooms.png](../../docs/design/rooms.png) và [my-bookings.png](../../docs/design/my-bookings.png).

1. **Màu chủ đạo `#b3121b`**: Tên ứng dụng trên thanh đầu trang, chữ và gạch chân mục điều hướng đang chọn, các nút hành động chính (`Đặt phòng`, `Đặt phòng này`, nút/mục lọc đang chọn), và chữ/viền nút `Hủy lịch` dùng màu `#b3121b`.
2. **Điều hướng 3 màn và giữ màn `Đặt phòng`**: Thanh điều hướng ngang đầu trang có 3 mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi`; giữ nguyên màn `Đặt phòng` với form đặt phòng hiện có và cập nhật ngay dữ liệu sang hai màn còn lại sau khi đặt.
3. **Bố cục dạng thẻ, không dùng bảng**: Danh sách phòng và danh sách lịch trên mọi màn hình hiển thị bằng thẻ (card) responsive cho cả desktop và điện thoại; không dùng `<table>`.
4. **Định dạng ngày hiển thị `DD/MM/YYYY`**: Mọi ngày hiển thị cho người dùng viết dạng `DD/MM/YYYY` (ví dụ `14/12/2026`).
5. **Màn `Phòng họp`**: Bộ lọc ngày `Ngày: DD/MM/YYYY` (mặc định `14/12/2026`), bấm vào nút lọc ngày mở được bộ chọn ngày và giữ nguyên ngày đang chọn khi chuyển tab; mỗi thẻ hiện tên phòng, `Sức chứa: X người`, khung giờ `HH:MM–HH:MM đã đặt` hoặc `Còn trống cả ngày`, nút `Đặt phòng này` điền sẵn phòng và ngày sang màn `Đặt phòng`.
6. **Màn `Lịch của tôi`**: Chỉ hiện lịch của `Nam`, mỗi thẻ hiện tiêu đề, tên phòng, `DD/MM/YYYY · HH:MM–HH:MM`, nhãn trạng thái (`Đã đặt` xanh nhạt, `Đã hủy` xám nhạt); lịch đã hủy ẩn nút `Hủy lịch`; bấm `Hủy lịch` phải hiện xác nhận tiếng Việt trước khi gửi yêu cầu hủy.
7. **Ngôn ngữ thông báo tiếng Việt**: Mọi nhãn giao diện, thông báo thành công, lỗi và hộp thoại xác nhận đều bằng tiếng Việt.
