import { StoreConfigProvider } from "./common/StoreConfig";

import { Provider } from "react-redux";
import { Routes, Route } from "react-router-dom";
import { HistoryRouter } from "redux-first-history/rr6";

import { store, history } from "./panels/client/store";

import ClientApp from "./panels/client";
import AdminApp from "./panels/admin";

function App() {
  return (
    <StoreConfigProvider>
      <Provider store={store}>
        <HistoryRouter history={history}>
          <Routes>
            <Route path="/admin/*" element={<AdminApp />} />
            <Route path="/*" element={<ClientApp />} />
          </Routes>
        </HistoryRouter>
      </Provider>
    </StoreConfigProvider>
  );
}

export default App;
