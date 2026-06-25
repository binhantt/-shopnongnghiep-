import { AdminFlash } from "@/features/admin/components/AdminFlash";
import { AdminTableShell } from "@/features/admin/components/AdminTableShell";
import { getSettings, saveBotApiKeyAction, updateSettingAction, type Setting } from "./actions";

const CARD_BG = "#ffffff";
const BORDER = "#e5e7eb";
const TEXT_MUTED = "#9ca3af";
const ACCENT = "#16a34a";
const INPUT_BG = "#ffffff";
const SUCCESS_BG = "#16a34a";

type SettingsPageProps = {
  searchParams?: Promise<{ status?: string }>;
};

export default async function SettingsPage({ searchParams }: Readonly<SettingsPageProps>) {
  const params = await searchParams;
  const settings = await getSettings();
  const maintenanceMode = settings.find((s) => s.key === "maintenance_mode");
  const apiKeyEnabled = settings.find((s) => s.key === "api_key_enabled");
  const bpSapEnabled = settings.find((s) => s.key === "bp_sap_enabled");
  const supportBotEnabled = settings.find((s) => s.key === "support_bot_enabled");
  const supportBotApiKey = settings.find((s) => s.key === "support_bot_api_key");

  return (
    <AdminTableShell subtitle="Cấu hình" title="Cài đặt hệ thống">
      <div className="grid min-w-0 gap-5">
        <AdminFlash status={params?.status} />

        {/* Maintenance Mode */}
        <section className="overflow-hidden rounded-lg border bg-white border border-gray-200 shadow-sm" style={{ borderColor: BORDER }}>
          <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_auto]" style={{ backgroundColor: CARD_BG }}>
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
                Hệ thống
              </p>
              <h2 className="mt-1 text-2xl font-semibold">Chế độ bảo trì</h2>
              <p className="mt-2 text-sm text-gray-500">
                Khi bật, người dùng sẽ thấy trang thông báo bảo trì thay vì trang chủ. Admin vẫn truy cập được dashboard.
              </p>
            </div>
            <form action={updateSettingAction} className="flex items-center">
              <input name="key" type="hidden" value="maintenance_mode" />
              <input
                name="value"
                type="hidden"
                value={maintenanceMode?.value ? "false" : "true"}
              />
              <button
                className="inline-flex h-10 min-w-28 items-center justify-center rounded-lg px-5 text-sm font-semibold text-white shadow-sm transition-all"
                style={{
                  backgroundColor: maintenanceMode?.value ? "#991b1b" : SUCCESS_BG,
                }}
              >
                {maintenanceMode?.value ? "Tắt bảo trì" : "Bật bảo trì"}
              </button>
            </form>
          </div>
        </section>

        {/* API Key */}
        <section className="overflow-hidden rounded-lg border bg-white border border-gray-200 shadow-sm" style={{ borderColor: BORDER }}>
          <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_auto]" style={{ backgroundColor: CARD_BG }}>
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
                Tích hợp
              </p>
              <h2 className="mt-1 text-2xl font-semibold">API Key</h2>
              <p className="mt-2 text-sm text-gray-500">
                Bật/tắt cho phép truy cập API bằng API key. Khi tắt, các request không có session hợp lệ sẽ bị từ chối.
              </p>
            </div>
            <form action={updateSettingAction} className="flex items-center">
              <input name="key" type="hidden" value="api_key_enabled" />
              <input
                name="value"
                type="hidden"
                value={apiKeyEnabled?.value ? "false" : "true"}
              />
              <button
                className="inline-flex h-10 min-w-28 items-center justify-center rounded-lg px-5 text-sm font-semibold text-white shadow-sm transition-all"
                style={{
                  backgroundColor: apiKeyEnabled?.value ? SUCCESS_BG : "#991b1b",
                }}
              >
                {apiKeyEnabled?.value ? "Đang bật" : "Đang tắt"}
              </button>
            </form>
          </div>
        </section>

        {/* BP SAP */}
        <section className="overflow-hidden rounded-lg border bg-white border border-gray-200 shadow-sm" style={{ borderColor: BORDER }}>
          <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_auto]" style={{ backgroundColor: CARD_BG }}>
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
                Tích hợp
              </p>
              <h2 className="mt-1 text-2xl font-semibold">BP SAP</h2>
              <p className="mt-2 text-sm text-gray-500">
                Bật/tắt đồng bộ dữ liệu với SAP. Khi bật, hệ thống sẽ tự động đồng bộ đối tác (business partner) với SAP.
              </p>
            </div>
            <form action={updateSettingAction} className="flex items-center">
              <input name="key" type="hidden" value="bp_sap_enabled" />
              <input
                name="value"
                type="hidden"
                value={bpSapEnabled?.value ? "false" : "true"}
              />
              <button
                className="inline-flex h-10 min-w-28 items-center justify-center rounded-lg px-5 text-sm font-semibold text-white shadow-sm transition-all"
                style={{
                  backgroundColor: bpSapEnabled?.value ? SUCCESS_BG : "#991b1b",
                }}
              >
                {bpSapEnabled?.value ? "Đang bật" : "Đang tắt"}
              </button>
            </form>
          </div>
        </section>

        {/* Support Bot */}
        <section className="overflow-hidden rounded-lg border bg-white border border-gray-200 shadow-sm" style={{ borderColor: BORDER }}>
          <div className="grid gap-5 p-5" style={{ backgroundColor: CARD_BG }}>
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
                Hỗ trợ
              </p>
              <h2 className="mt-1 text-2xl font-semibold">Bot hỗ trợ</h2>
              <p className="mt-2 text-sm text-gray-500">
                Cấu hình chatbot hỗ trợ khách hàng sử dụng API key bên thứ ba (OpenAI, Gemini...).
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
              {/* API Key input */}
              <form action={saveBotApiKeyAction} className="grid gap-2">
                <label className="text-xs font-semibold text-gray-500">API Key</label>
                <div className="flex gap-3">
                  <input
                    className="h-10 flex-1 rounded-lg border px-3 text-sm outline-none text-gray-900"
                    defaultValue={String(supportBotApiKey?.value ?? "")}
                    name="value"
                    placeholder="sk-... hoặc API key của bạn"
                    style={{ backgroundColor: INPUT_BG, borderColor: BORDER, minWidth: 280 }}
                    type="password"
                  />
                  <input name="key" type="hidden" value="support_bot_api_key" />
                  <button
                    className="inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold text-white transition-colors"
                    style={{ backgroundColor: SUCCESS_BG }}
                  >
                    Lưu key
                  </button>
                </div>
              </form>
              {/* Toggle */}
              <form action={updateSettingAction} className="flex items-center gap-3">
                <span className="text-xs font-semibold text-gray-500">Bật bot</span>
                <input name="key" type="hidden" value="support_bot_enabled" />
                <input
                  name="value"
                  type="hidden"
                  value={supportBotEnabled?.value ? "false" : "true"}
                />
                <button
                  className="inline-flex h-10 min-w-28 items-center justify-center rounded-lg px-5 text-sm font-semibold text-white shadow-sm transition-all"
                  style={{
                    backgroundColor: supportBotEnabled?.value ? SUCCESS_BG : "#991b1b",
                  }}
                >
                  {supportBotEnabled?.value ? "Đang bật" : "Đang tắt"}
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* All settings table */}
        <section className="min-w-0 overflow-hidden rounded-lg border bg-white border border-gray-200 shadow-sm" style={{ borderColor: BORDER }}>
          <div className="flex items-center justify-between gap-4 border-b p-5" style={{ borderColor: BORDER }}>
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
                Chi tiết
              </p>
              <h2 className="text-xl font-semibold">Tất cả cài đặt</h2>
            </div>
          </div>
          <div className="overflow-x-auto px-5 pb-3">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b" style={{ borderColor: BORDER, color: TEXT_MUTED }}>
                  <th className="w-[30%] py-3 pr-3 font-semibold">Khóa</th>
                  <th className="w-[40%] py-3 pr-3 font-semibold">Giá trị</th>
                  <th className="w-[30%] py-3 font-semibold">Cập nhật lần cuối</th>
                </tr>
              </thead>
              <tbody>
                {settings.length > 0 ? (
                  settings.map((setting) => (
                    <tr
                      className="border-b align-top last:border-0"
                      key={setting.key}
                      style={{ borderColor: ROW_BORDER }}
                    >
                      <td className="py-4 pr-3 font-semibold text-gray-900">{setting.key}</td>
                      <td className="py-4 pr-3">
                        <code className="rounded bg-white px-2 py-1 text-xs text-gray-700">
                          {formatValue(setting.value)}
                        </code>
                      </td>
                      <td className="py-4 text-xs text-gray-400">{setting.updatedAt ? formatDate(setting.updatedAt) : "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-10 text-center text-sm font-medium text-gray-400" colSpan={3}>
                      Chưa có cài đặt nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminTableShell>
  );
}

const ROW_BORDER = "#e5e7eb";

function formatValue(value: unknown): string {
  if (typeof value === "boolean") return value ? "true" : "false";
  if (value === null) return "null";
  return String(value);
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}
