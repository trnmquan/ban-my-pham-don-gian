# Glamour Shop — Ứng dụng bán mỹ phẩm (Expo Go)

React Native + Expo **SDK 58** (JavaScript, Class Component, Redux + redux-persist, json-server mock API). Chạy được trên Expo Go iOS/Android và sẵn sàng EAS Build APK.

## 1. Cài đặt & chạy

```bash
npm install
# Terminal 1: chạy mock REST API
npm run server          # json-server --watch db.json --port 3001 --host 0.0.0.0
# Terminal 2: chạy Expo
npm start          # hoac `expo start` — nhan `a` de mo Android emulator
```

Xem hướng dẫn chi tiết (chạy trên máy bạn, clone sang máy khác với IP khác): `HUONG_DAN_CLONE_MAY_KHAC.md`. Mặc định `baseUrl` trong repo là IP LAN của máy tác giả (`http://192.168.1.123:3001/`) — **phải đổi thành IP LAN của máy bạn** khi chạy bằng điện thoại thật.

Quét mã QR bằng Expo Go, hoặc nhấn `a` / `i` để mở emulator/simulator.

### Cấu hình `shared/baseUrl.js` (QUAN TRỌNG)

- Emulator Android (may tinh Windows): `http://10.0.2.2:3001/`
- iOS Simulator: `http://localhost:3001/`
- **Điện thoại thật (Expo Go): KHÔNG dùng `localhost`** — hãy thay bằng **IP LAN của máy tính**, ví dụ `http://192.168.1.12:3001/`. Điện thoại và máy tính phải cùng mạng Wi-Fi, tường/firewall không chặn cổng 3001.
- Render Free Tier: `https://<app-name>.onrender.com/`. Lưu ý **cold start** (lần gọi đầu có thể 30–60 giây — app đã có timeout 8s và banner "Thử lại" + dữ liệu cache) và **db.json bị reset khi container ngủ lại** (mọi đơn hàng/bình luận mới sẽ mất).

## 2. Tài khoản demo

| Username | Password |
|----------|----------|
| `demo`   | `123456` |

**Mock auth chỉ dành cho đồ án/demo.** Mật khẩu được lưu plain-text trên json-server. Sau đăng nhập/đăng ký, app luôn loại bỏ trường `password` trước khi đưa `currentUser` vào Redux/AsyncStorage (xem `stripPassword` trong `redux/ActionCreators.js`).

Khách có thể duyệt sản phẩm, tìm kiếm và thêm vào giỏ; khi bấm đặt hàng COD hoặc mở lịch sử đơn, app yêu cầu đăng nhập nhưng **vẫn giữ nguyên giỏ hàng**.

## 3. Chức năng

1. Đăng ký / đăng nhập (validate, kiểm tra trùng username, phiên đăng nhập qua redux-persist, đăng xuất có xác nhận trong Drawer).
2. Danh sách sản phẩm (FlatList, ảnh fallback, Loading, RefreshControl, cache AsyncStorage + banner khi server tắt).
3. Chi tiết sản phẩm + PanResponder (vuốt phải mở Modal bình luận, vuốt trái thêm nhanh có Alert) + bình luận POST `/comments`.
4. Tìm kiếm không dấu (`chong nang` → `Kem Chống Nắng...`), lọc danh mục, sắp xếp giá (Picker có `itemStyle` rõ trên iOS).
5. Thêm vào giỏ (cộng dồn quantity, badge Header + Drawer cập nhật tức thì).
6. Giỏ hàng: SwipeListView vuốt trái hiện Delete đỏ + Alert, tăng/giảm, xóa món/toàn bộ, tính tiền + ship (miễn phí từ 500.000₫).
7. Đặt hàng COD: Modal form, validate SĐT 10 số, POST `/orders`, Modal thành công kèm mã đơn.
8. Lịch sử đơn hàng: lọc theo user, RefreshControl, Modal chi tiết với date-fns `dd/MM/yyyy - HH:mm`.

## 4. Cấu trúc

```
App.js                         Provider + PersistGate + NavigationContainer
db.json                        Dữ liệu json-server (products/comments/orders/users)
shared/baseUrl.js              URL server (sửa IP LAN ở đây)
shared/helpers.js              formatCurrency, bỏ dấu, date-fns, tính ship
redux/                         ActionTypes, ActionCreators (thunk fetch), reducers, ConfigureStore
components/                    Loading, Main, Drawer, Login, Register, ProductList,
                               ProductDetail, Cart, OrderHistory
```

## 5. Build APK (EAS)

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

Cập nhật `app.json → expo.extra.eas.projectId` bằng projectId thật từ `eas init` trước khi build.

## 6. Ghi chú kỹ thuật

- `redux-thunk` được import đúng cú pháp v3: `import { thunk } from 'redux-thunk';`.
- `PersistGate` import từ `redux-persist/es/integration/react`; cấu hình `{ key: 'root', storage: AsyncStorage, debug: true }`.
- Ảnh sản phẩm dùng trực tiếp `source={{ uri: item.image }}` (không nối `baseUrl`).
- Dùng `@rneui/themed` 5.0.0 và `@react-native-vector-icons/fontawesome` (bộ icon modular) — tương thích Expo SDK 58 / React 19.3; khởi tạo theme bằng `createTheme` + `<ThemeProvider theme={theme}>` (không còn `configure`).
- Mọi `id`/`productId` đều ép `Number(...)`; listener `navigation.addListener('focus', ...)` và timer đều được hủy ở `componentWillUnmount`.
