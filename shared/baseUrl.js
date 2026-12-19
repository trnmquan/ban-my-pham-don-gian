/**
 * Base URL cua json-server (chay bang: npm run server).
 *
 * Mac dinh: http://localhost:3001/ — dung cho chay tren CHINH LAPTOP NO CHAY
 * `expo start` (emulator Android hoac iOS Simulator / web).
 *
 * - Emulator Android tren Windows: http://10.0.2.2:3001/
 *   (localhost trong emulator tro ve chinh emulator, khong phai may tinh).
 * - iOS Simulator (macOS): http://localhost:3001/
 * - Dien thoai THAT dung Expo Go: KHONG dung localhost — thay bang IP LAN cua
 *   laptop, vi du http://192.168.1.12:3001/ (cung Wi-Fi, mo cong 3001).
 *   Xem huong dan trong HUONG_DAN_CHAY_LAPTOP.md.
 */
export const baseUrl = 'http://192.168.1.123:3001/';
