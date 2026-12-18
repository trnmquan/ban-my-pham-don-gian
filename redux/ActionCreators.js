import AsyncStorage from '@react-native-async-storage/async-storage';
import { baseUrl } from '../shared/baseUrl';
import { generateOrderCode } from '../shared/helpers';
import * as ActionTypes from './ActionTypes';

/** fetch wrapper: timeout 8s -> co the hien banner cache khi server tat. */
const request = async (path, options = {}) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(baseUrl + path, {
      ...options,
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
};

// -------------------- Products --------------------
export const fetchProducts = () => async (dispatch) => {
  dispatch({ type: ActionTypes.PRODUCTS_LOADING });
  try {
    const data = await request('products');
    const products = Array.isArray(data) ? data : [];
    dispatch({ type: ActionTypes.PRODUCTS_SUCCESS, payload: products });
    AsyncStorage.setItem('cachedProducts', JSON.stringify(products)).catch(() => {});
    return products;
  } catch (error) {
    dispatch({ type: ActionTypes.PRODUCTS_FAILED, payload: error.message });
    try {
      const raw = await AsyncStorage.getItem('cachedProducts');
      const cached = raw ? JSON.parse(raw) : [];
      if (Array.isArray(cached) && cached.length > 0) {
        dispatch({ type: ActionTypes.PRODUCTS_FROM_CACHE, payload: cached });
      }
    } catch (_) {
      // bo qua cache hong
    }
    return [];
  }
};

// -------------------- Comments --------------------
export const fetchComments = () => async (dispatch) => {
  dispatch({ type: ActionTypes.COMMENTS_LOADING });
  try {
    const data = await request('comments');
    dispatch({
      type: ActionTypes.COMMENTS_SUCCESS,
      payload: Array.isArray(data) ? data : [],
    });
  } catch (error) {
    dispatch({ type: ActionTypes.COMMENTS_FAILED, payload: error.message });
  }
};

export const addComment = (comment) => async (dispatch) => {
  const body = {
    productId: Number(comment.productId),
    author: comment.author || 'Khách',
    text: comment.text,
    createdAt: comment.createdAt || new Date().toISOString(),
  };
  const data = await request('comments', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  dispatch({ type: ActionTypes.COMMENT_ADD_SUCCESS, payload: data });
  return data;
};

// -------------------- Cart (sync actions) --------------------
export const addToCart = (product, quantity = 1) => ({
  type: ActionTypes.CART_ADD,
  payload: {
    id: Number(product.id),
    name: product.name,
    image: product.image,
    price: Number(product.price),
    quantity: Math.max(1, Number(quantity) || 1),
  },
});

export const increaseCart = (id) => ({
  type: ActionTypes.CART_INCREASE,
  payload: Number(id),
});

export const decreaseCart = (id) => ({
  type: ActionTypes.CART_DECREASE,
  payload: Number(id),
});

export const removeFromCart = (id) => ({
  type: ActionTypes.CART_REMOVE,
  payload: Number(id),
});

export const clearCart = () => ({ type: ActionTypes.CART_CLEAR });

// -------------------- Orders --------------------
export const fetchOrders = () => async (dispatch) => {
  dispatch({ type: ActionTypes.ORDERS_LOADING });
  try {
    const data = await request('orders');
    dispatch({
      type: ActionTypes.ORDERS_SUCCESS,
      payload: Array.isArray(data) ? data : [],
    });
  } catch (error) {
    dispatch({ type: ActionTypes.ORDERS_FAILED, payload: error.message });
  }
};

export const placeOrder = (order) => async (dispatch) => {
  const body = {
    ...order,
    userId: Number(order.userId),
    subtotal: Number(order.subtotal),
    shippingFee: Number(order.shippingFee),
    total: Number(order.total),
    paymentMethod: 'COD',
    status: 'Chờ xác nhận',
    createdAt: order.createdAt || new Date().toISOString(),
  };
  const data = await request('orders', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  dispatch({ type: ActionTypes.ORDER_ADD_SUCCESS, payload: data });
  return data;
};

// -------------------- Auth (mock, chi cho do an/demo) --------------------
const stripPassword = (user) => {
  if (!user) return null;
  const { username, fullName, phone, address, createdAt } = user;
  return {
    id: Number(user.id),
    username,
    fullName,
    phone,
    address,
    createdAt,
  };
};

export const login = (username, password) => async (dispatch) => {
  const data = await request(
    `users?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`
  );
  const user = Array.isArray(data) ? data[0] : null;
  if (!user) throw new Error('Sai tên đăng nhập hoặc mật khẩu.');
  const safeUser = stripPassword(user);
  dispatch({ type: ActionTypes.AUTH_SET_USER, payload: safeUser });
  return safeUser;
};

export const checkUsernameExists = (username) => async () => {
  const data = await request(`users?username=${encodeURIComponent(username)}`);
  return Array.isArray(data) && data.length > 0;
};

export const register = (info) => async (dispatch) => {
  const exists = await checkUsernameExists(info.username);
  if (exists) throw new Error('Tên đăng nhập đã tồn tại.');
  const data = await request('users', {
    method: 'POST',
    body: JSON.stringify({
      username: info.username,
      password: info.password,
      fullName: info.fullName,
      phone: info.phone || '',
      address: info.address || '',
      createdAt: new Date().toISOString(),
    }),
  });
  // POST /users doi khi tra ve object co password -> luon loai bo truoc khi luu.
  const safeUser = stripPassword(data);
  dispatch({ type: ActionTypes.AUTH_SET_USER, payload: safeUser });
  return safeUser;
};

export const restoreUser = (user) => ({
  type: ActionTypes.AUTH_SET_USER,
  payload: stripPassword(user),
});

export const logout = () => ({ type: ActionTypes.AUTH_LOGOUT });

export { generateOrderCode };
