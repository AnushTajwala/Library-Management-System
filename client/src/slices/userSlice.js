import { createSlice } from "@reduxjs/toolkit";

// ── Read persisted auth state from localStorage on startup ──
const loadState = () => {
  try {
    const serializedUser = localStorage.getItem("lms_user");
    const serializedToken = localStorage.getItem("lms_token");
    return {
      user: serializedUser ? JSON.parse(serializedUser) : null,
      token: serializedToken ? serializedToken : null,
    };
  } catch {
    return { user: null, token: null };
  }
};

const persistedState = loadState();

const initialState = {
  user: persistedState.user,
  token: persistedState.token,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      // Persist to localStorage
      if (action.payload) {
        localStorage.setItem("lms_user", JSON.stringify(action.payload));
      } else {
        localStorage.removeItem("lms_user");
      }
    },
    setToken: (state, action) => {
      state.token = action.payload;
      // Persist to localStorage
      if (action.payload) {
        localStorage.setItem("lms_token", action.payload);
      } else {
        localStorage.removeItem("lms_token");
      }
    },
  },
});

export const { setUser, setToken } = userSlice.actions;
export default userSlice.reducer;
