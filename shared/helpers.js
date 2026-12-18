import { format } from 'date-fns';

/** 285000 -> "285.000₫" */
export const formatCurrency = (value) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '0₫';
  return `${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')}₫`;
};

/** Bo dau tieng Viet, chuyen thuong, giu lai cac ki tu khong dau. */
export const removeVietnameseTones = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a')
    .replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e')
    .replace(/ì|í|ị|ỉ|ĩ/g, 'i')
    .replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o')
    .replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u')
    .replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y')
    .replace(/đ/g, 'd')
    .replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, 'A')
    .replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, 'E')
    .replace(/Ì|Í|Ị|Ỉ|Ĩ/g, 'I')
    .replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, 'O')
    .replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, 'U')
    .replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, 'Y')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
};

/** Tim kiem khong dau, khong phan biet hoa thuong tren nhieu truong. */
export const matchesSearch = (product, keyword) => {
  const normalized = removeVietnameseTones(keyword);
  if (!normalized) return true;
  if (!product) return false;
  const haystack = removeVietnameseTones(
    [product.name, product.brand, product.description, product.category]
      .filter(Boolean)
      .join(' ')
  );
  return haystack.indexOf(normalized) !== -1;
};

/** date-fns: "2026-12-10T09:30:00Z" -> "10/12/2026 - 16:30" */
export const formatDateTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (isNaN(date.getTime())) return String(value);
  return format(date, 'dd/MM/yyyy - HH:mm');
};

/** Tao ma don hang ngan gon, dung de hien thi va luu vao json-server. */
export const generateOrderCode = () => {
  const now = new Date();
  const stamp = `${String(now.getDate()).padStart(2, '0')}${String(
    now.getMonth() + 1
  ).padStart(2, '0')}${String(now.getFullYear()).slice(2)}`;
  const random = Math.floor(1000 + Math.random() * 9000);
  return `DH${stamp}${random}`;
};

export const SHIPPING_FEE = 30000;
export const FREE_SHIP_THRESHOLD = 500000;

export const calcShippingFee = (subtotal) =>
  Number(subtotal) >= FREE_SHIP_THRESHOLD ? 0 : SHIPPING_FEE;
