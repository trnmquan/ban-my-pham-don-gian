# Hướng dẫn chạy app trên máy khác (sau khi clone)

App: **Glamour Shop** — React Native + Expo **SDK 58**, Redux + redux-persist, json-server (mock API).
Hướng dẫn này dành cho người clone repo về máy **mới**, với **IP LAN khác** và dùng **điện thoại thật + Expo Go**.

> Nếu dùng Android emulator / iOS Simulator / web, xem mục **"Trường hợp khác"** ở cuối.

---

## 1. Yêu cầu

- Node.js **20+** (khuyến nghị 22 LTS; máy đang dùng 24 vẫn OK). Kiểm tra: `node -v`
- Git: `git --version`
- Điện thoại cài app **Expo Go** (App Store / Google Play), cùng Wi-Fi với máy tính.
- Máy tính và điện thoại **cùng mạng Wi-Fi** (không dùng Guest Wi-Fi / mạng công ty cách ly client).

---

## 2. Clone & cài đặt

Mở PowerShell (hoặc Terminal), chọn thư mục muốn chứa project:

```powershell
git clone https://github.com/trnmquan/ban-my-pham-don-gian.git
cd ban-my-pham-don-gian
npm install
```

`npm install` kéo ~680 package. Có vài warning `deprecated` là từ dependency cũ của json-server — **không sao**, không ảnh hưởng chạy app.

Kiểm tra Expo sau khi cài:

```powershell
npx expo --version
npx expo-doctor
```

Phải thấy `58.x.x` và **`20/20 checks passed`**. Nếu doctor báo lỗi package, chạy:

```powershell
npx expo install --fix
```

---

## 3. Tìm IP LAN của máy bạn

Trên **chính máy chạy Expo**, chạy:

```powershell
ipconfig
```

Tìm mục đang dùng (thường là `Wireless LAN adapter Wi-Fi` hoặc `Ethernet adapter Ethernet`), dòng:

```
IPv4 Address. . . . . . . . . . . : 192.168.1.50
```

Ghi lại IP này (ví dụ `192.168.1.50`). **IP này sẽ khác IP trong repo (`192.168.1.123`) — phải sửa.**

> Không dùng `127.0.0.1` hay `localhost` cho điện thoại thật: điện thoại sẽ gọi về chính nó, không phải máy tính.

---

## 4. Sửa `shared/baseUrl.js`

Mở file `shared/baseUrl.js`, đổi dòng cuối:

```js
export const baseUrl = 'http://192.168.1.123:3001/';
```

thành IP của bạn:

```js
export const baseUrl = 'http://192.168.1.50:3001/';
```

Giữ nguyên cổng `3001` và dấu `/` cuối. Lưu file.

---

## 5. Chạy 2 terminal cùng lúc

### Terminal 1 — API (json-server)

```powershell
npm run server
```

Thấy:

```
JSON Server started on PORT :3001
Resources
http://0.0.0.0:3001/products ...
```

Giữ terminal này chạy suốt lúc dùng app. Để test nhanh từ terminal khác:

```powershell
Invoke-WebRequest http://192.168.1.50:3001/products
```

Phải trả `StatusCode 200`. Thay IP vừa tìm vào.

### Terminal 2 — Expo

```powershell
npx expo start --host lan
```

Terminal hiện mã QR dạng `exp://192.168.1.50:8081`. **Quét mã QR bằng Expo Go** (camera trên iOS, hoặc nút quét trong Expo Go trên Android).

> Lưu ý: nếu QR hiện `exp://127.0.0.1:8081` thay vì IP LAN, chạy lại lệnh sau (thay IP của bạn):
>
> ```powershell
> $env:REACT_NATIVE_PACKAGER_HOSTNAME='192.168.1.50'; npx expo start --host lan
> ```
>
> Biến này ép Expo phát bundle và metadata đúng IP LAN (cần thiết trên một số Windows).

---

## 6. Đăng nhập & dùng thử

Tài khoản demo:

| Username | Password |
|----------|----------|
| `demo`   | `123456` |

Luồng thử nhanh:
1. Trang **Mỹ phẩm Glamour**: tìm kiếm (`chong nang`), lọc danh mục, thêm vào giỏ.
2. Chạm icon giỏ hàng trên header → **Giỏ hàng**: tăng/giảm số lượng, vuốt trái xóa.
3. **Tiến hành đặt hàng (COD)** → điền form (SĐT đúng 10 số) → **Xác nhận đặt hàng**.
4. Alert báo thành công → bấm **Xem lịch sử đơn**.
5. Hoặc mở menu **≡ → Lịch sử đơn hàng** để xem mọi lúc; chạm vào đơn để xem chi tiết.

---

## 7. Firewall Windows (nếu điện thoại không tải được)

Nếu QR quét xong app báo không tải được / trắng màn, có thể Windows Firewall chặn cổng `3001` và `8081`.
Mở **PowerShell với quyền Administrator** rồi chạy (thay `192.168.1.50` = IP của bạn nếu muốn giới hạn, hoặc bỏ `-RemoteAddress` để cho mọi máy trong LAN):

```powershell
New-NetFirewallRule -DisplayName 'Glamour API 3001' -Direction Inbound -Protocol TCP -LocalPort 3001 -Action Allow -Profile Private
New-NetFirewallRule -DisplayName 'Expo Dev 8081' -Direction Inbound -Protocol TCP -LocalPort 8081 -Action Allow -Profile Private
```

Kiểm tra lại từ điện thoại: mở Safari/Chrome truy cập `http://192.168.1.50:3001/products` → phải thấy JSON sản phẩm.

---

## 8. Trường hợp khác

| Môi trường | `baseUrl` trong `shared/baseUrl.js` | Lệnh chạy Expo |
|------------|--------------------------------------|----------------|
| Điện thoại thật (Expo Go) | `http://IP_LAN:3001/` | `npx expo start --host lan` |
| Android emulator (Windows) | `http://10.0.2.2:3001/` | `npx expo start` rồi nhấn `a` |
| iOS Simulator (macOS) | `http://localhost:3001/` | `npx expo start` rồi nhấn `i` |
| Web browser | `http://localhost:3001/` | `npx expo start --web` |

> Android emulator: `localhost` trong emulator trỏ về chính emulator, phải dùng `10.0.2.2` để nói về máy tính.

---

## 9. Lỗi thường gặp

| Triệu chứng | Cách xử lý |
|-------------|-----------|
| App báo “Không kết nối được máy chủ”, có banner + nút **Thử lại** | Chưa chạy `npm run server`, hoặc sửa `baseUrl` sai IP / quên restart Expo |
| QR hiện `exp://127.0.0.1:8081` | Dùng lệnh có `REACT_NATIVE_PACKAGER_HOSTNAME` ở mục 5 |
| Expo báo `Port 8081 is being used` | Đóng Expo cũ (`Ctrl+C`) hoặc `npx expo start --host lan --port 8082` |
| `npx expo doctor` báo thiếu package | `npx expo install --fix`, rồi chạy lại doctor |
| Đổi `baseUrl` nhưng app vẫn dùng IP cũ | Stop Expo (`Ctrl+C`), chạy lại; trong app lắc nhẹ hoặc nhấn `r` để reload |
| Đơn/bình luận mới mất sau restart | Dữ liệu nằm ở `db.json`; nhớ giữ Terminal 1 chạy, đừng xóa file |
| App báo SDK incompatible | Expo Go trên điện thoại phải là bản mới (SDK 58). Cập nhật Expo Go trong App Store/Google Play |

---

## 10. Reset dữ liệu demo

Tắt json-server (`Ctrl+C` ở Terminal 1), mở `db.json`:
- `orders`: để `[]` (hoặc giữ vài đơn mẫu)
- `comments`: để 1 bình luận mẫu

Rồi chạy lại `npm run server`.

---

## 11. Build APK (EAS) — không bắt buộc

```powershell
npm install -g eas-cli
eas login
eas init          # lấy projectId thật, dán vào app.json → expo.extra.eas.projectId
eas build -p android --profile preview
```

---

**Tóm tắt 4 bước nhớ:** `npm install` → `ipconfig` lấy IP → sửa `shared/baseUrl.js` → chạy 2 terminal (`npm run server` + `npx expo start --host lan`) → quét QR.
