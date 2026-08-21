import { configureStore } from "@reduxjs/toolkit";
import type { Reducer, UnknownAction } from "redux";

import appReducer from "../reducers/apps";
import deskReducer from "../reducers/desktop";
import fileReducer from "../reducers/files";
import globalReducer from "../reducers/globals";
import menusReducer from "../reducers/menu";
import settReducer from "../reducers/settings";
import paneReducer from "../reducers/sidepane";
import menuReducer from "../reducers/startmenu";
import taskReducer from "../reducers/taskbar";
import wallReducer from "../reducers/wallpaper";
import widReducer from "../reducers/widpane";

const legacyReducer = (reducer: unknown) =>
  reducer as Reducer<any, UnknownAction>;

export const store = configureStore({
  reducer: {
    wallpaper: legacyReducer(wallReducer),
    taskbar: legacyReducer(taskReducer),
    desktop: legacyReducer(deskReducer),
    startmenu: legacyReducer(menuReducer),
    sidepane: legacyReducer(paneReducer),
    widpane: legacyReducer(widReducer),
    apps: legacyReducer(appReducer),
    menus: legacyReducer(menusReducer),
    globals: legacyReducer(globalReducer),
    setting: legacyReducer(settReducer),
    files: legacyReducer(fileReducer),
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
