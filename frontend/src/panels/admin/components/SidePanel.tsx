import { useSelector } from "react-redux";
import type { RootState } from "../store";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import Profile from "./profile/Profile.tsx";

const menuItems = [
  { path: "/admin", label: "Dashboard", icon: "bi-grid" },
  { path: "/admin/products", label: "Products", icon: "bi-box-seam" },
  { path: "/admin/categories", label: "Categories", icon: "bi-tags" },
  { path: "/admin/subcategories", label: "Subcategories", icon: "bi-diagram-3" },
  { path: "/admin/collections", label: "Collections", icon: "bi-collection" },
  { path: "/admin/orders", label: "Orders", icon: "bi-bag" },
  { path: "/admin/customers", label: "Customers", icon: "bi-people" },
  { path: "/admin/discounts", label: "Discounts", icon: "bi-percent" },
  { path: "/admin/inventory", label: "Inventory", icon: "bi-boxes" },
  { path: "/admin/fulfillment", label: "Shipping & Payments", icon: "bi-truck" },
  { path: "/admin/content", label: "Content", icon: "bi-file-text" },
  { path: "/admin/settings", label: "Settings & Administrators", icon: "bi-gear" },
];

function SidePanel() {
  const [isExpanded, setIsExpanded] = useState(false);
  const permission = useSelector((state: RootState) => state.user.data?.permission);
  const allowed: Record<string, string[]> = {
    catalog: ["products", "categories", "subcategories", "collections", "discounts", "inventory"],
    fulfillment: ["orders", "fulfillment"],
    content: ["content"],
  };
  const visible =
    permission && permission !== "owner"
      ? menuItems.filter((item) => allowed[permission]?.includes(item.path.split("/")[2] ?? ""))
      : menuItems;

  return (
    <aside
      className="d-flex flex-column flex-shrink-0 p-3 border-end bg-white"
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
      style={{
        width: isExpanded ? "300px" : "80px",
        height: "100vh",
        position: "sticky",
        top: 0,
        overflowX: "hidden",
        overflowY: "auto",
        transition: "width 0.25s ease",
      }}
    >
      {/* Admin Profile */}
      <div className="mb-4 pt-1">
        <Profile isExpanded={isExpanded} />
      </div>

      {/* Navigation */}
      <nav className="nav nav-pills flex-column gap-1">
        {visible.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/admin"}
            title={!isExpanded ? item.label : undefined}
            aria-label={item.label}
            className={`nav-link d-flex align-items-center rounded-0 ${
              isExpanded ? "gap-3" : "justify-content-center"
            }`}
            style={({ isActive }) => ({
              backgroundColor: isActive ? "#212529" : "transparent",
              color: isActive ? "#FFFFFF" : "black",
              height: "48px",
              padding: isExpanded ? "0 14px" : "0",
              whiteSpace: "nowrap",
            })}
          >
            <i
              className={`bi ${item.icon} fs-5 d-flex align-items-center justify-content-center`}
              style={{
                width: "24px",
                height: "24px",
                flexShrink: 0,
                lineHeight: 1,
              }}
            ></i>

            {isExpanded && (
              <span className="small d-flex align-items-center " style={{ lineHeight: 1 }}>
                {item.label}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Back to Store */}
      <div className="mt-auto pt-3">
        <NavLink
          to="/"
          title={!isExpanded ? "Back to Store" : undefined}
          aria-label="Back to Store"
          className={`nav-link d-flex align-items-center ${isExpanded ? "gap-3" : "justify-content-center"}`}
          style={{
            height: "48px",
            padding: isExpanded ? "0 14px" : "0",
            borderRadius: "8px",
          }}
        >
          <div
            className="d-flex align-items-center justify-content-center "
            style={{
              width: "28px",
              height: "28px",
              flexShrink: 0,
            }}
          >
            <i
              className="bi bi-shop fs-5"
              style={{
                color: "#FF6B35",
                lineHeight: 1,
              }}
            ></i>
          </div>

          {isExpanded && (
            <span
              className="small d-flex align-items-center "
              style={{
                lineHeight: 1,
              }}
            >
              View Store
            </span>
          )}
        </NavLink>
      </div>
    </aside>
  );
}

export default SidePanel;
