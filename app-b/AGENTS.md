# Quy ước dự án Đặt phòng họp

Tham chiếu giao diện tại [rooms.png](docs/design/rooms.png) và [my-bookings.png](docs/design/my-bookings.png). Chỉ liệt kê các quyết định kiểm được trên web và chưa thể hiện sẵn trong code khởi đầu:

1. **Màu chủ đạo `#b3121b`**: Tên ứng dụng trên thanh đầu trang, chữ và gạch chân của mục điều hướng đang chọn, các nút hành động chính (`Đặt phòng`, `Đặt phòng này`), và chữ/viền nút `Hủy lịch` dùng màu `#b3121b`.
2. **Điều hướng 3 màn và giữ màn `Đặt phòng`**: Thanh điều hướng ngang đầu trang có 3 mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi`; giữ nguyên màn `Đặt phòng` với form đặt phòng hiện có (gồm Phòng, Nội dung, Ngày, Từ, Đến) hoạt động bình thường, và đặt xong thì dữ liệu ở hai màn còn lại cập nhật ngay.
3. **Bố cục dạng thẻ, không dùng bảng**: Danh sách phòng ở `Phòng họp` và danh sách lịch ở `Lịch của tôi` hiển thị bằng thẻ (card) responsive cho cả desktop và điện thoại; không dùng `<table>`.
4. **Định dạng ngày hiển thị `DD/MM/YYYY`**: Mọi ngày hiển thị cho người dùng (bộ lọc ngày, thẻ lịch, thông báo) viết dạng `DD/MM/YYYY` (ví dụ `14/12/2026`); dữ liệu gửi API và lưu SQLite vẫn giữ `YYYY-MM-DD` (ví dụ `2026-12-14`).
5. **Màn `Phòng họp` (xem lịch theo ngày và điền nhanh)**: Hiển thị bộ lọc/chọn ngày dạng `Ngày: DD/MM/YYYY` (mặc định `14/12/2026` để xem ngay dữ liệu mẫu và cho đổi ngày); mỗi thẻ phòng hiện tên phòng, `Sức chứa: X người`, các khung giờ còn hiệu lực đã đặt trong ngày (`HH:MM–HH:MM đã đặt` hoặc `Còn trống cả ngày`), và nút `Đặt phòng này` chuyển sang màn `Đặt phòng` với phòng và ngày đã chọn sẵn.
6. **Màn `Lịch của tôi` (lọc đúng người dùng và trạng thái)**: Chỉ hiển thị các lịch có `owner = "Nam"` từ SQLite; mỗi thẻ hiện tiêu đề cuộc họp, tên phòng, `DD/MM/YYYY · HH:MM–HH:MM`, và nhãn trạng thái (`Đã đặt` nền xanh nhạt, `Đã hủy` nền xám nhạt).
7. **Hủy lịch bằng đổi trạng thái, không xóa dòng**: Khi hủy lịch, cập nhật trạng thái bản ghi trong bảng `bookings` thành đã hủy (`cancelled`) thay vì `DELETE` dòng; trên web lịch chuyển sang nhãn `Đã hủy`, ẩn nút `Hủy lịch`, giữ nguyên sau khi tải lại trang, và không còn chặn đặt trùng khung giờ đó.
8. **Hỏi xác nhận trước khi hủy**: Bấm `Hủy lịch` phải hiện bước xác nhận bằng tiếng Việt trước khi gửi yêu cầu hủy; nếu người dùng chọn giữ lại/hủy thao tác thì lịch vẫn là `Đã đặt`.
9. **Ngôn ngữ thông báo tiếng Việt**: Mọi nhãn giao diện, thông báo thành công, thông báo lỗi và câu xác nhận mới thêm đều viết bằng tiếng Việt.
10. **Không quản lý CRUD phòng họp**: Không có giao diện hay API thêm, sửa, xóa phòng họp; danh sách phòng chỉ đọc từ `/api/rooms`.
11. **Không đăng nhập và không chép dữ liệu giả từ mockup**: Dùng duy nhất người dùng thử `Nam`, không tạo màn đăng nhập hay đổi tài khoản, và không chép dữ liệu giả trong ảnh mẫu (như lịch `"Ôn tập sprint"`) vào code hay dữ liệu khởi tạo.
12. **Bộ lọc ngày mở lịch khi bấm và giữ ngày giữa các tab**: Bấm vào nút lọc ngày (`Ngày: DD/MM/YYYY`) ở màn `Phòng họp` phải mở được bộ chọn ngày trên trình duyệt, và giữ nguyên ngày đang chọn khi chuyển sang tab khác rồi quay lại.
