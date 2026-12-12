import { Navigate, useLocation } from "react-router-dom";

import type { ReactNode } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";

interface Props {
  children: ReactNode;
}

function ProtectedRoute({ children }: Props) {
  const location = useLocation();
  const { data, loading } = useSelector((state: RootState) => state.user);

  if (loading) {
    return <p>Checking authentication...</p>;
  }

  if (!data) {
    return <p>Administrator access required.</p>;
  }

  if (data.role !== "admin") {
    return <p>Access denied.</p>;
  }

  const allowed: Record<string, string[]> = {
    catalog: ["products", "categories", "subcategories", "collections", "discounts", "inventory"],
    fulfillment: ["orders", "fulfillment"],
    content: ["content"],
  };
  const scope = location.pathname.split("/")[2] ?? "";
  if (data.permission && data.permission !== "owner" && scope !== "profile" && !allowed[data.permission]?.includes(scope)) {
    const destination = allowed[data.permission]?.[0];
    return destination ? <Navigate to={`/admin/${destination}`} replace /> : <p>Access denied.</p>;
  }
  return <>{children}</>;
}

export default ProtectedRoute;
