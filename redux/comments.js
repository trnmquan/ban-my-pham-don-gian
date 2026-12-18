import * as ActionTypes from './ActionTypes';

const initialState = {
  isLoading: false,
  errMess: null,
  comments: [],
};

export const commentsReducer = (state = initialState, action) => {
  switch (action.type) {
    case ActionTypes.COMMENTS_LOADING:
      return { ...state, isLoading: true };
    case ActionTypes.COMMENTS_SUCCESS:
      return { ...state, isLoading: false, errMess: null, comments: action.payload };
    case ActionTypes.COMMENTS_FAILED:
      return { ...state, isLoading: false, errMess: action.payload };
    case ActionTypes.COMMENT_ADD_SUCCESS:
      return action.payload && action.payload.id
        ? {
            ...state,
            isLoading: false,
            comments: [
              ...state.comments.filter((c) => Number(c.id) !== Number(action.payload.id)),
              action.payload,
            ],
          }
        : state;
    default:
      return state;
  }
};
