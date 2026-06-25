import type { ReactNode } from "react";

type AdminColumn<Row> = {
  key: string;
  header: string;
  render: (row: Row) => ReactNode;
};

export function AdminDataTable<Row>({
  columns,
  emptyText = "Chưa có dữ liệu",
  minWidth = 760,
  rows,
}: Readonly<{
  columns: AdminColumn<Row>[];
  emptyText?: string;
  minWidth?: number;
  rows: Row[];
}>) {
  return (
    <section
      className="rounded-xl border"
      style={{
        backgroundColor: "#ffffff",
        borderColor: "#e5e7eb",
      }}
    >
      <div className="overflow-x-auto p-5">
        <table className="w-full text-left text-sm" style={{ minWidth, color: "#111827" }}>
          <thead>
            <tr className="border-b" style={{ borderColor: "#e5e7eb", color: "#6b7280" }}>
              {columns.map((column) => (
                <th className="py-3 font-semibold uppercase tracking-wider text-xs" key={column.key}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length > 0 ? (
              rows.map((row, index) => (
                <tr
                  className="border-b last:border-0 hover:bg-gray-50"
                  key={index}
                  style={{ borderColor: "#e5e7eb" }}
                >
                  {columns.map((column) => (
                    <td className="py-3 pr-4 align-top" key={column.key} style={{ color: "#374151" }}>
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td className="py-8 text-center text-sm" style={{ color: "#9ca3af" }} colSpan={columns.length}>
                  {emptyText}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
