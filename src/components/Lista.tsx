import React from "react";

export type ListaColumn<T> = {
  key: keyof T;
  label: string;
  render?: (value: any, row: T) => React.ReactNode;
};

export type ListaAction<T> = {
  label: string;
  onClick: (row: T) => void;
  className?: string;
};

interface ListaProps<T> {
  data: T[];
  columns: ListaColumn<T>[];
  actions?: ListaAction<T>[];
  rowKey?: (row: T) => string | number;
  className?: string;
  loading?: boolean;
}

export function Lista<T extends { [key: string]: any }>({
  data,
  columns,
  actions = [],
  rowKey,
  className = "",
  loading = false,
}: ListaProps<T>) {
  return (
    <div className={`card-tech overflow-x-auto animate-fade-in ${className}`} tabIndex={0} aria-label="Tabela danych">
      <table className="table-tech">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={String(col.key)}>
                {col.label}
              </th>
            ))}
            {actions.length > 0 && <th>Akcje</th>}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: 5 }).map((_, idx) => (
              <tr key={idx}>
                {columns.map((col, cidx) => (
                  <td key={cidx}><div className="skeleton-text" /></td>
                ))}
                {actions.length > 0 && <td><div className="skeleton-btn" /></td>}
              </tr>
            ))
          ) : (
            data.map((row, idx) => (
              <tr key={rowKey ? rowKey(row) : idx}>
                {columns.map((col) => (
                  <td key={String(col.key)}>
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
                {actions.length > 0 && (
                  <td>
                    <div className="flex gap-2">
                      {actions.map((action, aIdx) => (
                        <button
                          key={aIdx}
                          className={action.className || "btn-tech px-2 py-1 text-sm"}
                          onClick={() => action.onClick(row)}
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Lista;
