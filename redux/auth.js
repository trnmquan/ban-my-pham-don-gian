import * as ActionTypes from './ActionTypes';

// currentUser KHONG bao gio chua password (mock auth).
const initialState = { currentUser: null };

export const authReducer = (state = initialState, action) => {
  switch (action.type) {
    case ActionTypes.AUTH_SET_USER:
      return { ...state, currentUser: action.payload || null };
    case ActionTypes.AUTH_LOGOUT:
      return { ...state, currentUser: null };
    default:
      return state;
  }
};
