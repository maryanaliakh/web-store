import { InfoPage, RouteSeo } from "./components/content/Content";
import "./index.css";
import { Routes, Route } from "react-router-dom";

import { ProductDetailsContainer } from "./pages/ProductDetails.tsx";
import { ProductsContainer } from "./pages/Products.tsx";
import { ProductsFavoriteContainer } from "./pages/Favorites.tsx";
import { CartContainer } from "./pages/Cart.tsx";
import { HomeContainer } from "./pages/Home.tsx";
import GoogleCallback from "./pages/auth/GoogleCallback.tsx";
import { OrderContainer } from "./pages/Order.tsx";
import { OrderSuccessContainer } from "./pages/OrderSuccess.tsx";
import { AccountContainer } from "./pages/Account.tsx";

import UserProvider from "./components/user/UserProvider.tsx";

function Index() {
  return (
    <>
      <UserProvider />
      <RouteSeo />

      <Routes>
        <Route path="/auth/google/callback" element={<GoogleCallback />} />
        <Route path="/product/:id" element={<ProductDetailsContainer />} />
        <Route path="/products" element={<ProductsContainer />} />
        <Route path="/favorites" element={<ProductsFavoriteContainer />} />
        <Route path="/cart" element={<CartContainer />} />
        <Route path="/checkout" element={<OrderContainer />} />
        <Route path="/order-success" element={<OrderSuccessContainer />} />
        <Route path="/" element={<HomeContainer />} />
        <Route path="/info/:slug" element={<InfoPage />} />
        <Route path="/account" element={<AccountContainer />} />
      </Routes>
    </>
  );
}

export default Index;
