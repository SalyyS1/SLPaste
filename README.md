# SLPaste

Trình quản lý Clipboard cục bộ siêu nhẹ cho Windows (Tauri 2 + Rust + React 19), phát triển tiếp và tối ưu toàn diện từ nền tảng mã nguồn mở EcoPaste với giao diện hiện đại, hỗ trợ 100% Tiếng Việt và khắc phục triệt để các lỗi không mở được ứng dụng trên Windows.

[Tải bản cài Windows x64 mới nhất (GitHub Releases)](https://github.com/SalyyS1/SLPaste/releases)

## Vì sao tạo bản SLPaste thay cho bản EcoPaste gốc?

Khi tải bản phát hành cũ của EcoPaste trên Windows, người dùng thường gặp lỗi **"Không thể mở ứng dụng này / App can't run on your PC"** hoặc bấm mở mà không hiện gì trên màn hình do các nguyên nhân sau - toàn bộ đã được xử lý trong SLPaste:

1. **Đóng gói chuẩn kiến trúc Windows x64:** Bản gốc đặt tệp `arm64-setup.exe` lên đầu danh sách Releases khiến người dùng PC x64 dễ bấm nhầm và bị Windows báo không thể chạy. SLPaste phát hành rõ ràng `SLPaste_<ver>_x64-setup.exe` (bộ cài per-user không đòi admin) và `SLPaste-portable.exe` (chạy ngay không cần cài), tự động kéo Microsoft Edge WebView2 nếu máy thiếu.
2. **Khởi động an toàn, không văng app khi trùng phím tắt:** Nếu `Alt+C` hoặc phím tắt khác đang bị phần mềm khác chiếm, SLPaste ghi cảnh báo nhẹ và vẫn mở bình thường thay vì sập ngay lúc khởi chạy.
3. **Luôn hiện cửa sổ khi mở thủ công:** Khi bấm mở từ Desktop/Start Menu (không phải tự khởi động ngầm), SLPaste luôn hiển thị cửa sổ Clipboard ngay lập tức thay vì ẩn hoàn toàn dưới khay hệ thống.
4. **Sửa lỗi lệch/ẩn cửa sổ ngoài màn hình Windows (DPI & Minimize):** Tự động lọc bỏ tọa độ lỗi `(-32000, -32000)` hoặc kích thước `0x0` khi thu nhỏ và định vị theo tọa độ pixel vật lý chuẩn trên màn hình độ phân giải cao (150%/200% DPI).
5. **Tối ưu gõ Tiếng Việt (Unikey / EVKey) và tìm kiếm có dấu:** Chặn lỗi nút Enter lúc gõ bộ gõ Tiếng Việt bị nhận nhầm thành lệnh dán; tìm kiếm tiếng Việt có dấu và ký tự đặc biệt hoạt động ổn định, không lỗi SQLite FTS5.
6. **Ghim cửa sổ không nuốt phím app khác:** Khi bật ghim cửa sổ Clipboard, bàn phím vẫn gõ bình thường ở trình duyệt/editor khác khi chuyển tiêu điểm.
7. **Loại bỏ hoàn toàn tên miền cập nhật đã hết hạn (`ecopaste.cn`):** Kiểm tra phát hành sạch sẽ qua GitHub Releases của `SalyyS1/SLPaste`.

## Tính năng nổi bật

- **100% Tiếng Việt mặc định** (672 chuỗi giao diện + menu chuột phải native + menu khay hệ thống), chuyển nhanh `VI / EN` ngay trên thanh tiêu đề.
- **Giao diện Slate-Navy / Cyan hiện đại** với phông chữ tự nhúng **Be Vietnam Pro** và **JetBrains Mono** hiển thị dấu tiếng Việt sắc nét ngay cả khi không có mạng.
- **Nhận diện thông minh nội dung sao chép:** Văn bản, HTML/RTF, hình ảnh, tệp tin/thư mục, ô xem trước mã màu HEX/RGB, huy hiệu tên miền cho liên kết URL.
- **Phím tắt tiện lợi:**
  - `Alt + C`: Mở / ẩn nhanh cửa sổ Clipboard (tùy chọn thay thế `Win + V` trong Cài đặt).
  - `Alt + X` hoặc nút bánh răng trên thanh tiêu đề: Mở Cài đặt.
  - `Space` (nhấn giữ): Xem trước đầy đủ nội dung đang chọn.
  - `Ctrl + 1..0`: Dán nhanh 1 trong 10 mục đầu tiên.
  - `Ctrl + F`: Nhảy vào ô tìm kiếm.
  - `Ctrl + P`: Ghim / bỏ ghim cửa sổ.
- **Sao lưu mã hóa cục bộ:** Hỗ trợ xuất/nhập tệp `.ecopastebak` (tương thích ngược với bản sao lưu của EcoPaste cũ).

## Ghi nhận mã nguồn mở (Attribution)

SLPaste được xây dựng tiếp trên mã nguồn mở Apache-2.0 của [EcoPasteHub/EcoPaste](https://github.com/EcoPasteHub/EcoPaste) (Copyright ayangweb and contributors), bảo toàn đầy đủ giấy phép `LICENSE` gốc.
