/**
 * Base URL cua json-server (chay bang: npm run server).
 *
 * Mac dinh trong repo: http://192.168.1.123:3001/ — IP LAN cua may clone lua dau.
 * KHACH CLONE REPO: bat buoc doi thanh IP LAN cua MAY BAN (xem `ipconfig`),
 * vi IP trong repo khong dung cho mang cua ban. Xem HUONG_DAN_CLONE_MAY_KHAC.md.
 *
 * - Dien thoai that (Expo Go): http://IP_LAN:3001/  ( cung Wi-Fi, mo cong 3001 ).
 * - Emulator Android tren Windows: http://10.0.2.2:3001/
 *   (localhost trong emulator tro ve chinh emulator, khong phai may tinh).
 * - iOS Simulator (macOS) / web: http://localhost:3001/
 * - Render free tier: https://<app-name>.onrender.com/ (cold start 30-60s,
 *   db.json reset khi container ngu).
 */
export const baseUrl = 'http://192.168.1.123:3001/';
