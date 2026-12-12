export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterConfig {
  key: string;
  defaultValue: string;
  options: FilterOption[];
}

interface FiltersProps {
  filters: Record<string, string>;
  config: FilterConfig[];
  onUpdate: (key: string, value: string) => void;
  onClear: () => void;
}

export function Filters({ filters, config, onUpdate, onClear }: FiltersProps) {
  const hasSelectedFilters = config.some((item) => (filters[item.key] ?? item.defaultValue) !== item.defaultValue);

  return (
    <div className="d-flex align-items-center gap-2 h-100">
      <div className="d-flex flex-grow-1 gap-2" style={{ minWidth: 0 }}>
        {config.map((item) => (
          <select
            key={item.key}
            className="form-select form-select-sm bg-white rounded-0 border-0 shadow-none px-2"
            style={{ minWidth: 0, height: "40px" }}
            value={filters[item.key] ?? item.defaultValue}
            onChange={(event) => onUpdate(item.key, event.target.value)}
          >
            {item.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ))}
      </div>

      {hasSelectedFilters && (
        <button
          type="button"
          className="btn btn-dark btn-sm rounded-0 px-3 flex-shrink-0 text-nowrap"
          style={{ height: "40px" }}
          onClick={onClear}
        >
          CLEAR ALL
        </button>
      )}
    </div>
  );
}
