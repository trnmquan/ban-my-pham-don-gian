import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStore, applyMiddleware } from 'redux';
import { thunk } from 'redux-thunk';
import logger from 'redux-logger';
import { persistStore, persistCombineReducers } from 'redux-persist';

import * as ActionTypes from './ActionTypes';
import { productsReducer } from './products';
import { commentsReducer } from './comments';
import { cartReducer } from './cart';
import { ordersReducer } from './orders';
import { authReducer } from './auth';

const config = { key: 'root', storage: AsyncStorage, debug: true };

const rootReducer = persistCombineReducers(config, {
  products: productsReducer,
  comments: commentsReducer,
  cart: cartReducer,
  orders: ordersReducer,
  auth: authReducer,
});

/** Tra ve { persistor, store } dung cho <Provider> + <PersistGate>. */
export const ConfigureStore = () => {
  const store = createStore(rootReducer, applyMiddleware(thunk, logger));
  const persistor = persistStore(store);
  return { persistor, store };
};

export { ActionTypes };
