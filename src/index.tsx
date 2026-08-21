import { Suspense } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";

import App from "./App";
import store from "./app/store";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Unable to start Win11React: root element was not found.");
}

createRoot(rootElement).render(
  <Suspense
    fallback={
      <div id="sus-fallback" role="status">
        <h1>Loading</h1>
      </div>
    }
  >
    <Provider store={store}>
      <App />
    </Provider>
  </Suspense>
);
