export const getSearchParam = (search: string, param: string): string | undefined => {
  const params = new URLSearchParams(search);
  return params.get(param) || undefined;
};

export const getSearchParams = (search: string, param: string): string[] => {
  const params = new URLSearchParams(search);
  return params.getAll(param);
};

export const updateUrlFilter = (search: string, key: string, value: string | string[]): string => {
  const params = new URLSearchParams(search);

  params.delete(key);

  if (typeof value === "string") {
    if (value.length > 0 && value !== "all" && value !== "default") {
      params.set(key, value);
    }
  } else {
    value.forEach((item) => {
      if (item.length > 0) {
        params.append(key, item);
      }
    });
  }

  return params.toString();
};
