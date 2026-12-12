import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
export type StoreConfig = {
  store_name: string;
  support_email: string;
  support_phone: string;
  currency: string;
  announcement: string;
  maintenance_mode: boolean;
};
const fallback: StoreConfig = {
  store_name: "BUBBLE",
  support_email: "",
  support_phone: "",
  currency: "PLN",
  announcement: "",
  maintenance_mode: false,
};
const Context = createContext<StoreConfig>(fallback);
const root = (import.meta.env.VITE_API_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const refreshStoreConfig = () => window.dispatchEvent(new Event("store-config-updated"));
export function StoreConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<StoreConfig | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    const load = () => {
      setError(false);
      fetch(`${root}/api/store-settings`)
        .then((r) => {
          if (!r.ok) throw new Error("Settings unavailable");
          return r.json();
        })
        .then((data) => {
          if (active) setConfig(data);
        })
        .catch(() => {
          if (active) setError(true);
        });
    };
    load();
    window.addEventListener("store-config-updated", load);
    return () => {
      active = false;
      window.removeEventListener("store-config-updated", load);
    };
  }, []);
  if (!config)
    return (
      <div className="container py-5 text-center">
        {error ? (
          <>
            <p>Store configuration is unavailable. Check the backend and apply the admin migration.</p>
            <button className="btn btn-dark" onClick={refreshStoreConfig}>
              Retry
            </button>
          </>
        ) : (
          <p>Loading store...</p>
        )}
      </div>
    );
  return <Context.Provider value={config}>{children}</Context.Provider>;
}
export const useStoreConfig = () => useContext(Context);
export function CurrencyCode() {
  return <>{useStoreConfig().currency}</>;
}
