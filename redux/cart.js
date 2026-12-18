import * as ActionTypes from './ActionTypes';

const initialState = [];

const sameId = (item, id) => Number(item.id) === Number(id);

export const cartReducer = (state = initialState, action) => {
  switch (action.type) {
    case ActionTypes.CART_ADD: {
      const item = action.payload;
      const existing = state.find((line) => sameId(line, item.id));
      if (existing) {
        return state.map((line) =>
          sameId(line, item.id)
            ? { ...line, quantity: Number(line.quantity) + item.quantity }
            : line
        );
      }
      return [...state, item];
    }
    case ActionTypes.CART_INCREASE:
      return state.map((line) =>
        sameId(line, action.payload)
          ? { ...line, quantity: Number(line.quantity) + 1 }
          : line
      );
    case ActionTypes.CART_DECREASE:
      return state
        .map((line) =>
          sameId(line, action.payload)
            ? { ...line, quantity: Number(line.quantity) - 1 }
            : line
        )
        .filter((line) => Number(line.quantity) >= 1);
    case ActionTypes.CART_REMOVE:
      return state.filter((line) => !sameId(line, action.payload));
    case ActionTypes.CART_CLEAR:
      return [];
    default:
      return state;
  }
};
