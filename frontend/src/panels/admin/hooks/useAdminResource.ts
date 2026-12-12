import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store";
import type { Resource } from "../store/resource";

export function useAdminResource<T>(
  key: string,
  initial: T,
  select: (state: RootState) => Resource<T>,
  load: (dispatch: AppDispatch) => Promise<void>
) {
  const dispatch = useDispatch<AppDispatch>();
  const resource = useSelector(select);
  const [version, setVersion] = useState(0);
  const [started, setStarted] = useState<string | null>(null);
  const initialRef = useRef(initial);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const token = key + "|" + version;

  useEffect(() => {
    setStarted(token);
    void dispatch(load);
  }, [dispatch, load, token]);

  const current = started === token && resource.key === key ? resource : null;
  return {
    data: current ? current.data : initialRef.current,
    error: current?.error ?? "",
    loading: !current || current.loading,
    reload,
  };
}
