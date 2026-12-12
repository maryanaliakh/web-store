import { Provider } from "react-redux";
import { Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { store } from "./store";
import UserProvider from "./components/user/UserProvider.ts";
import ProtectedRoute from "./components/auth/ProtectedRoute.tsx";
import SidePanel from "./components/SidePanel.tsx";
import { MyProfile } from "./pages/profile/MyProfile";
import { ChangePassword } from "./pages/profile/ChangePassword";
import { DashboardContainer } from "./pages/Dashboard.tsx";
import { ProductsContainer } from "./pages/product/Products.tsx";
import { EditProductContainer } from "./pages/product/EditProduct.tsx";
import { AddProductContainer } from "./pages/product/AddProduct.tsx";
import { CategoriesContainer } from "./pages/category/Categories.tsx";
import { AddCategoryContainer } from "./pages/category/AddCategory.tsx";
import { EditCategoryContainer } from "./pages/category/EditCategory.tsx";
import { SubcategoriesContainer } from "./pages/subcategory/Subcategories.tsx";
import { AddSubcategoryContainer } from "./pages/subcategory/AddSubcategory.tsx";
import { EditSubcategoryContainer } from "./pages/subcategory/EditSubcategory.tsx";
import { CollectionsContainer } from "./pages/collection/Collections.tsx";
import { AddCollectionContainer } from "./pages/collection/AddCollection.tsx";
import { EditCollectionContainer } from "./pages/collection/EditCollection.tsx";
import { OrdersContainer } from "./pages/order/Orders.tsx";
import { OrderDetailsContainer } from "./pages/order/OrderDetails.tsx";
import { OrderManageContainer } from "./pages/order/OrderManage.tsx";
import { CustomersContainer } from "./pages/customer/Customers";
import { CustomerDetailsContainer } from "./pages/customer/CustomerDetails";
import { DiscountsContainer } from "./pages/discount/Discounts.tsx";
import { AddDiscountContainer } from "./pages/discount/AddDiscount.tsx";
import { EditDiscountContainer } from "./pages/discount/EditDiscount.tsx";
import { Inventory } from "./pages/inventory/Inventory";
import { ManageStock } from "./pages/inventory/ManageStock";
import { StockHistory } from "./pages/inventory/StockHistory";
import { Content } from "./pages/content/Content";
import { DeleteContent } from "./pages/content/DeleteContent";
import { Fulfillment } from "./pages/fulfillment/Fulfillment";
import { ReturnDetails } from "./pages/fulfillment/ReturnDetails";
import { Administrators } from "./pages/administrator/Administrators";
import { AddStaff } from "./pages/administrator/AddStaff";
import { EditStaff } from "./pages/administrator/EditStaff";
import { AddContent } from "./pages/content/AddContent";
import { EditContent } from "./pages/content/EditContent";
import { SettingsContainer } from "./pages/settings/Settings";
import "./index.css";
function Index() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (/^\/admin\/(inventory|content|fulfillment|settings|profile)(\/|$)/.test(pathname)) window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <Provider store={store}>
      <UserProvider />

      <ProtectedRoute>
        <div className="d-flex min-vh-100 bg-body-tertiary">
          <SidePanel />

          <main className="flex-grow-1 p-4">
            <Routes>
              <Route index element={<DashboardContainer />} />
              <Route path="profile" element={<MyProfile />} />
              <Route path="profile/password" element={<ChangePassword />} />

              <Route path="products" element={<ProductsContainer />} />
              <Route path="products/:id/edit" element={<EditProductContainer />} />
              <Route path="products/create" element={<AddProductContainer />} />

              <Route path="categories" element={<CategoriesContainer />} />
              <Route path="categories/create" element={<AddCategoryContainer />} />
              <Route path="categories/:id/edit" element={<EditCategoryContainer />} />

              <Route path="subcategories" element={<SubcategoriesContainer />} />
              <Route path="subcategories/create" element={<AddSubcategoryContainer />} />
              <Route path="subcategories/:id/edit" element={<EditSubcategoryContainer />} />

              <Route path="collections" element={<CollectionsContainer />} />
              <Route path="collections/create" element={<AddCollectionContainer />} />
              <Route path="collections/:id/edit" element={<EditCollectionContainer />} />

              <Route path="orders" element={<OrdersContainer />} />
              <Route path="orders/:id" element={<OrderDetailsContainer />} />
              <Route path="orders/:id/actions" element={<OrderManageContainer />} />

              <Route path="customers" element={<CustomersContainer />} />
              <Route path="customers/:id" element={<CustomerDetailsContainer />} />

              <Route path="discounts" element={<DiscountsContainer />} />
              <Route path="discounts/create" element={<AddDiscountContainer />} />
              <Route path="discounts/:id/edit" element={<EditDiscountContainer />} />

              <Route path="inventory" element={<Inventory />} />
              <Route path="inventory/history" element={<StockHistory />} />
              <Route path="inventory/:id/edit" element={<ManageStock />} />
              <Route path="inventory/:id/history" element={<StockHistory />} />
              <Route path="fulfillment" element={<Fulfillment />} />
              <Route path="fulfillment/returns/:id" element={<ReturnDetails />} />
              <Route path="fulfillment/:tab" element={<Fulfillment />} />
              <Route path="fulfillment/configuration/:kind/create" element={<SettingsContainer mode="fulfillment" />} />
              <Route
                path="fulfillment/configuration/:kind/:id/edit"
                element={<SettingsContainer mode="fulfillment" />}
              />
              <Route path="content" element={<Content />} />
              <Route path="content/create" element={<AddContent />} />
              <Route path="content/:id/edit" element={<EditContent />} />
              <Route path="content/:id/delete" element={<DeleteContent />} />
              <Route path="settings" element={<Administrators />} />
              <Route path="settings/:tab" element={<Administrators />} />
              <Route path="settings/staff/create" element={<AddStaff />} />
              <Route path="settings/staff/:id/edit" element={<EditStaff />} />
            </Routes>
          </main>
        </div>
      </ProtectedRoute>
    </Provider>
  );
}

export default Index;
