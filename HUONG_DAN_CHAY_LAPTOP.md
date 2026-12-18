# Hướng dẫn chạy trên Laptop (cách dùng `expo start`)

App gồm **2 phần chạy cùng lúc**: máy chủ API (`json-server`) và Expo (`expo start` / `npm start`).

## Bước 1 — Cài đặt (làm 1 lần)

Mở PowerShell tại thư mục dự án:

```powershell
cd d:\MY
npm install
```

## Bước 2 — Chạy máy chủ API (Terminal 1)

```powershell
npm run server
```

Thấy dòng `JSON Server started on PORT :3001` là OK. Giữ terminal này chạy suốt lúc dùng app.

> `shared/baseUrl.js` hiện để `http://localhost:3001/` — đúng cho chạy ngay trên chính laptop này (emulator Android dùng `http://10.0.2.2:3001/`; Xe tam sửa trong file nếu dùng Android emulator).

## Bước 3 — Chạy Expo (Terminal 2)

Mở **terminal mới** (vẫn `cd d:\MY`):

```powershell
npm start
```

Lệnh trên chính là `expo start`. Terminal hiện bảng QR và các phím tắt:

| Phím | Hành động |
|------|-----------|
| `a`  | Mở **Android emulator** (đã cài Android Studio) |
| `i`  | Mở **iOS Simulator** (chỉ có trên macOS) |
| `w`  | Mở trong trình duyệt web |
| `s`  | Chuyển sang chế độ LAN (dùng khi quét QR bằng điện thoại thật) |

**Cách bạn hay dùng trên laptop:** chạy `npm start`, sau đó nhấn `a` là app mở luôn trong Android emulator; không cần quét mã QR.

## Bước 4 — Đăng nhập

Tài khoản demo: `demo` / `123456` (hoặc đăng ký tài khoản mới — dữ liệu lưu trong `db.json`).

## Nếu dùng điện thoại thật (Expo Go) thay vì emulator

`localhost` trên điện thoại không trỏ về laptop, phải đổi `shared/baseUrl.js`:

1. Xem IP LAN của laptop:

   ```powershell
   ipconfig
   ```

   Tìm dòng **IPv4 Address** của card Wi-Fi, ví dụ `192.168.1.12`.

2. Sửa file `shared/baseUrl.js`:

   ```js
   export const baseUrl = 'http://192.168.1.12:3001/';
   ```

3. Khởi động lại Expo (`Ctrl+C` rồi `npm start`), nhấn `s` để chuyển sang LAN, quét QR bằng Expo Go. Điện thoại và laptop phải **cùng Wi-Fi** và Windows Firewall không chặn cổng 3001 (nếu chặn: cho phép `node.exe` qua firewall hoặc tắt firewall tạm thời khi demo).

## Lỗi thường gặp

| Triệu chứng | Cách sửa |
|-------------|----------|
| App báo “Không kết nối được máy chủ”, hiện banner + nút **Thử lại** | Chưa chạy `npm run server`, hoặc sai IP trong `baseUrl.js` |
| Emulator Android không tải được dữ liệu | Đổi `baseUrl` thành `http://10.0.2.2:3001/` |
| Điện thoại thật không tải được | Đổi `localhost` thành IP LAN laptop (`ipconfig`), nhấn `s` trong Expo |
| `npm start` báo cổng 8081 bị chiếm | Đóng Expo cũ (`Ctrl+C`) hoặc chạy `npm start -- --port 8082` |
| Sửa code mà emulator không cập nhật | Lắc nhẹ để Reload (hoặc nhấn `r` trong terminal Expo) |
| Đơn hàng/bình luận mới không còn sau khi tắt server | `json-server` ghi vào `db.json`; nhớ giữ terminal 1 chạy và không xóa file |

## Reset dữ liệu demo

Tắt `json-server` (`Ctrl+C` ở Terminal 1), mở `db.json`, đưa `comments` về 1 bình luận và `orders` về `[]`, rồi chạy lại `npm run server`.
