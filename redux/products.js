import * as ActionTypes from './ActionTypes';

const initialState = {
  isLoading: false,
  errMess: null,
  products: [],
  fromCache: false,
};

export const productsReducer = (state = initialState, action) => {
  switch (action.type) {
    case ActionTypes.PRODUCTS_LOADING:
      return { ...state, isLoading: true, errMess: null };
    case ActionTypes.PRODUCTS_SUCCESS:
      return {
        ...state,
        isLoading: false,
        errMess: null,
        products: action.payload,
        fromCache: false,
      };
    case ActionTypes.PRODUCTS_FROM_CACHE:
      return {
        ...state,
        isLoading: false,
        errMess: 'Không kết nối được máy chủ. Đang hiển thị dữ liệu đã lưu.',
        products: action.payload,
        fromCache: true,
      };
    case ActionTypes.PRODUCTS_FAILED:
      return {
        ...state,
        isLoading: false,
        errMess: action.payload || 'Không thể tải sản phẩm.',
        fromCache: false,
      };
    default:
      return state;
  }
};
