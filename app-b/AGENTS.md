# Quy ước chung dự án Đặt phòng họp

Quy ước giao diện đã được tách sang [.agents/rules/ui-conventions.md](.agents/rules/ui-conventions.md) với điều kiện kích hoạt `trigger: glob` (`**/src/**/*.jsx, **/src/**/*.css, **/index.html`). File này giữ lại các quy ước dữ liệu, API và phạm vi dự án:

1. **Định dạng ngày trong dữ liệu**: API và SQLite luôn lưu và truyền ngày theo chuẩn `YYYY-MM-DD` (ví dụ `2026-12-14`).
2. **Hủy lịch bằng đổi trạng thái, không xóa dòng**: Khi hủy lịch, cập nhật trạng thái bản ghi trong bảng `bookings` thành `cancelled` thay vì `DELETE` dòng; lịch đã hủy không chặn đặt trùng giờ nữa.
3. **Phạm vi người dùng & không CRUD phòng**: Dùng duy nhất người dùng thử `Nam`, không tạo màn đăng nhập hay đổi tài khoản; không thêm giao diện hay API thêm, sửa, xóa phòng họp (chỉ đọc `/api/rooms`).
4. **Không dùng dữ liệu giả từ mockup và giữ DB sạch sau kiểm thử**: Không chép dữ liệu mẫu giả trong ảnh thiết kế (như `"Ôn tập sprint"`) vào code hay seed DB; dọn file `server/data.db` tạm nếu chạy script kiểm thử.
