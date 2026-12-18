import * as ActionTypes from './ActionTypes';

const initialState = {
  isLoading: false,
  errMess: null,
  orders: [],
};

export const ordersReducer = (state = initialState, action) => {
  switch (action.type) {
    case ActionTypes.ORDERS_LOADING:
      return { ...state, isLoading: true, errMess: null };
    case ActionTypes.ORDERS_SUCCESS:
      return { ...state, isLoading: false, errMess: null, orders: action.payload };
    case ActionTypes.ORDERS_FAILED:
      return { ...state, isLoading: false, errMess: action.payload };
    case ActionTypes.ORDER_ADD_SUCCESS:
      return action.payload && action.payload.id
        ? {
            ...state,
            isLoading: false,
            orders: [
              action.payload,
              ...state.orders.filter((o) => Number(o.id) !== Number(action.payload.id)),
            ],
          }
        : state;
    default:
      return state;
  }
};
