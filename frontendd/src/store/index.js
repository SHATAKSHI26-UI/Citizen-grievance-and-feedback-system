import { configureStore } from '@reduxjs/toolkit';
import thunk from 'redux-thunk';

// Reducers
const authReducer = (state = { isAuthenticated: false, user: null }, action) => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
    case 'REGISTER_SUCCESS':
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
      };
    case 'LOGOUT':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
      };
    default:
      return state;
  }
};

const complaintsReducer = (state = { complaints: [], loading: false }, action) => {
  switch (action.type) {
    case 'FETCH_COMPLAINTS_START':
      return {
        ...state,
        loading: true,
      };
    case 'FETCH_COMPLAINTS_SUCCESS':
      return {
        ...state,
        loading: false,
        complaints: action.payload,
      };
    case 'FETCH_COMPLAINTS_FAIL':
      return {
        ...state,
        loading: false,
      };
    default:
      return state;
  }
};

const rootReducer = {
  auth: authReducer,
  complaints: complaintsReducer,
};

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(thunk)
});

export default store; 

