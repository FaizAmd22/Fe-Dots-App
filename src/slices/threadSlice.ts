/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  data: [] as any[],
};

export const threadSlice = createSlice({
  name: "thread",
  initialState,
  reducers: {
    addThread: (state, action) => {
      state.data = action.payload;
      // const newThreads = action.payload;
      // state.data.unshift(newThreads);
      console.log("data di threadSlice :", action.payload);
      
    },
    appendThread: (state, action) => {
      state.data = [...state.data, ...action.payload];
      console.log("append thread di threadSlice :", action.payload);
    },
  },
});

export const { addThread, appendThread } = threadSlice.actions;

export const selectThread = (state: any) => state.thread.data;

export default threadSlice.reducer;
