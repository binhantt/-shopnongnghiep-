import { AdminFlash } from "@/features/admin/components/AdminFlash";
import { AdminStatusBadge } from "@/features/admin/components/AdminStatusBadge";
import { AdminTableShell } from "@/features/admin/components/AdminTableShell";
import { serverApiRequest } from "@/shared/api/server-api";
import Link from "next/link";
import { hideActivityLogAction } from "./actions";

const CARD_BG = "#ffffff";
const BORDER = "#e5e7eb";
const TEXT_MUTED = "#9ca3af";
const ACCENT = "#16a34a";
const ROW_BORDER = "#e5e7eb";
const INPUT_BG = "#ffffff";

const pageSize = 8;

interface ActivityLog {
  id: string;
  userId: string | null;
  userName: string | null;
  action: string;
  method: string;
  path: string;
  resource: string | null;
  resourceId: string | null;
  statusCode: number | null;
  query: Record<string, unknown>;
  requestBody: Record<string, unknown>;
  ip: string | null;
  userAgent: string | null;
  createdAt: string;
}

type ActivityLogsPageProps = {
  searchParams?: Promise<{
    action?: string;
    page?: string;
    resource?: string;
    status?: string;
  }>;
};

export default async function ActivityLogsPage({ searchParams }: Readonly<ActivityLogsPageProps>) {
  const params = await searchParams;
  const action = params?.action?.trim() ?? "";
  const currentPage = getPage(params?.page);
  const resource = params?.resource?.trim() ?? "";
  const apiParams = new URLSearchParams({
    limit: String(pageSize + 1),
    offset: String((currentPage - 1) * pageSize),
  });

  if (action) apiParams.set("action", action);
  if (resource) apiParams.set("resource", resource);
  // Không hiển thị thao tác xem — chỉ thêm, sửa, xóa
  if (!action) apiParams.set("excludeAction", "get");

  const fetchedLogs = await serverApiRequest<ActivityLog[]>(`/activity-logs?${apiParams.toString()}`);
  const logs = fetchedLogs.slice(0, pageSize);
  const hasNextPage = fetchedLogs.length > pageSize;

  return (
    <AdminTableShell subtitle="Audit" title="Nhật ký thao tác">
      <div className="grid min-w-0 gap-5">
        <AdminFlash status={params?.status} />

        <section className="overflow-hidden rounded-lg border bg-white border border-gray-200 shadow-sm" style={{ borderColor: BORDER }}>
          <div className="grid gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_auto]" style={{ backgroundColor: CARD_BG }}>
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
                Lịch sử audit người dùng
              </p>
              <h2 className="mt-1 text-2xl font-semibold">Lịch sử thao tác người dùng</h2>
              <p className="mt-2 text-sm text-gray-500">
                Theo dõi thao tác tạo, cập nhật và xóa. Xóa log chỉ ẩn dữ liệu, không xóa khỏi database.
              </p>
            </div>
            <AdminStatusBadge tone="accent">{logs.length} log</AdminStatusBadge>
          </div>

          <form className="grid gap-3 border-t p-5 sm:grid-cols-[1fr_1fr_auto]" style={{ borderColor: BORDER }}>
            <input name="page" type="hidden" value="1" />
            <FilterInput label="Thao tác" name="action" placeholder="get, create, update, delete" value={action} />
            <FilterInput label="Tài nguyên" name="resource" placeholder="orders, pay, users..." value={resource} />
            <button className="mt-5 h-10 rounded-lg bg-white px-4 text-sm font-semibold text-gray-900 sm:mt-6">
              Lọc log
            </button>
          </form>
        </section>

        <section className="min-w-0 overflow-hidden rounded-lg border bg-white border border-gray-200 shadow-sm" style={{ borderColor: BORDER }}>
          <div className="overflow-x-auto px-5 pb-3">
            <table className="w-full min-w-[980px] table-fixed text-left text-sm">
              <thead>
                <tr className="border-b" style={{ borderColor: BORDER, color: TEXT_MUTED }}>
                  <th className="w-[13%] py-3 pr-3 font-semibold">Thời gian</th>
                  <th className="w-[11%] py-3 pr-3 font-semibold">Thao tác</th>
                  <th className="w-[9%] py-3 pr-3 font-semibold">Trạng thái</th>
                  <th className="w-[18%] py-3 pr-3 font-semibold">Người dùng</th>
                  <th className="w-[27%] py-3 pr-3 font-semibold">Path</th>
                  <th className="w-[14%] py-3 pr-3 font-semibold">Nội dung</th>
                  <th className="w-[8%] py-3 font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {logs.length > 0 ? (
                  logs.map((log) => <ActivityLogRow key={log.id} log={log} />)
                ) : (
                  <tr>
                    <td className="py-10 text-center text-sm font-medium text-gray-400" colSpan={7}>
                      Chưa có log nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            action={action}
            currentPage={currentPage}
            hasNextPage={hasNextPage}
            resource={resource}
          />
        </section>
      </div>
    </AdminTableShell>
  );
}

function Pagination({
  action,
  currentPage,
  hasNextPage,
  resource,
}: Readonly<{
  action: string;
  currentPage: number;
  hasNextPage: boolean;
  resource: string;
}>) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4" style={{ borderColor: BORDER }}>
      <p className="text-sm font-semibold text-gray-500">Trang {currentPage} - mỗi trang {pageSize} log</p>
      <div className="flex gap-2">
        {currentPage > 1 ? (
          <PageLink action={action} page={currentPage - 1} resource={resource}>
            Trước
          </PageLink>
        ) : (
          <span className="inline-flex h-10 items-center rounded-lg bg-white px-4 text-sm font-semibold text-gray-300">Trước</span>
        )}
        {hasNextPage ? (
          <PageLink action={action} page={currentPage + 1} resource={resource}>
            Sau
          </PageLink>
        ) : (
          <span className="inline-flex h-10 items-center rounded-lg bg-white px-4 text-sm font-semibold text-gray-300">Sau</span>
        )}
      </div>
    </div>
  );
}

function PageLink({
  action,
  children,
  page,
  resource,
}: Readonly<{
  action: string;
  children: string;
  page: number;
  resource: string;
}>) {
  const params = new URLSearchParams({ page: String(page) });

  if (action) params.set("action", action);
  if (resource) params.set("resource", resource);

  return (
    <Link
      className="inline-flex h-10 items-center rounded-lg bg-white px-4 text-sm font-semibold text-gray-900"
      href={`/admin/dashboard/activity-logs?${params.toString()}`}
    >
      {children}
    </Link>
  );
}

function ActivityLogRow({ log }: Readonly<{ log: ActivityLog }>) {
  return (
    <tr className="border-b align-top last:border-0" style={{ borderColor: ROW_BORDER }}>
      <td className="py-4 pr-3 text-xs text-gray-400">{formatDate(log.createdAt)}</td>
      <td className="py-4 pr-3">
        <AdminStatusBadge tone={getActionTone(log.action)}>{log.method} {log.action}</AdminStatusBadge>
        <p className="mt-1 truncate text-xs text-gray-400">{log.resource ?? "-"}</p>
      </td>
      <td className="py-4 pr-3 font-semibold">{log.statusCode ?? "-"}</td>
      <td className="py-4 pr-3">
        <p className="truncate text-xs font-semibold text-gray-700">{log.userName ?? log.userId ?? "guest"}</p>
        <p className="mt-1 truncate text-xs text-gray-300">{log.ip ?? "-"}</p>
      </td>
      <td className="py-4 pr-3">
        <p className="truncate font-semibold">{log.path}</p>
        <p className="mt-1 truncate text-xs text-gray-400">{log.resourceId ?? "-"}</p>
      </td>
      <td className="py-4 pr-3">
        <code className="line-clamp-3 block whitespace-pre-wrap break-all rounded bg-white p-2 text-xs text-gray-500">
          {JSON.stringify(log.requestBody)}
        </code>
      </td>
      <td className="py-4">
        <form action={hideActivityLogAction}>
          <input name="id" type="hidden" value={log.id} />
          <button className="h-9 rounded-lg border px-3 text-xs font-semibold text-red-300 hover:bg-white/5" style={{ borderColor: BORDER }}>
            Ẩn
          </button>
        </form>
      </td>
    </tr>
  );
}

function FilterInput({
  label,
  name,
  placeholder,
  value,
}: Readonly<{ label: string; name: string; placeholder: string; value: string }>) {
  return (
    <label>
      <span className="text-xs font-semibold text-gray-500">{label}</span>
      <input
        className="mt-2 h-10 w-full rounded-lg border px-3 text-sm outline-none text-gray-900"
        defaultValue={value}
        name={name}
        placeholder={placeholder}
        style={{ backgroundColor: INPUT_BG, borderColor: BORDER }}
      />
    </label>
  );
}

function getActionTone(action: string): "accent" | "neutral" | "success" {
  if (action === "create") return "success";
  if (action === "update") return "accent";
  return "neutral";
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

function getPage(value?: string): number {
  const page = Number(value ?? 1);

  return Number.isFinite(page) && page > 0 ? Math.trunc(page) : 1;
}
