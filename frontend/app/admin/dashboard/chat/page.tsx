import { AdminFlash } from "@/features/admin/components/AdminFlash";
import { AdminTableShell } from "@/features/admin/components/AdminTableShell";
import { serverApiRequest } from "@/shared/api/server-api";
import { ChatManager } from "./ChatManager";
import { saveBotApiKeyAction, saveBotModelAction, saveSystemPromptAction, updateSettingAction } from "./actions";

const CARD_BG = "#ffffff";
const BORDER = "#e5e7eb";
const TEXT_MUTED = "#9ca3af";
const ACCENT = "#16a34a";
const INPUT_BG = "#ffffff";
const SUCCESS_BG = "#16a34a";

type SettingsPageProps = {
  searchParams?: Promise<{ status?: string }>;
};

type Setting = {
  key: string;
  value: unknown;
  updatedAt: string;
};

type ChatMessage = {
  id: string;
  sessionId: string;
  role: "user" | "bot";
  content: string;
  imageUrl?: string;
  createdAt: string;
};

async function getSettings(): Promise<Setting[]> {
  try {
    return await serverApiRequest<Setting[]>("/settings");
  } catch {
    return [];
  }
}

async function getChatMessages(page = 1, pageSize = 8) {
  try {
    return await serverApiRequest<{
      data: ChatMessage[];
      total: number;
      page: number;
      pageSize: number;
    }>(`/chat-messages?page=${page}&pageSize=${pageSize}`);
  } catch {
    return { data: [], total: 0, page: 1, pageSize: 8 };
  }
}

export default async function AdminChatPage({ searchParams }: Readonly<SettingsPageProps>) {
  const params = await searchParams;
  const settings = await getSettings();
  const messages = await getChatMessages();

  const supportBotEnabled = settings.find((s) => s.key === "support_bot_enabled");
  const supportBotApiKey = settings.find((s) => s.key === "support_bot_api_key");
  const supportBotModel = settings.find((s) => s.key === "support_bot_model");
  const supportBotSystemPrompt = settings.find((s) => s.key === "support_bot_system_prompt");

  return (
    <AdminTableShell subtitle="Quản lý" title="Chat bot hỗ trợ">
      <div className="grid min-w-0 gap-5">
        <AdminFlash status={params?.status} />

        {/* Cấu hình bot */}
        <section
          className="overflow-hidden rounded-lg border shadow-sm"
          style={{ backgroundColor: CARD_BG, borderColor: BORDER }}
        >
          <div className="grid gap-5 p-5" style={{ backgroundColor: CARD_BG }}>
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
                Cấu hình
              </p>
              <h2 className="mt-1 text-xl font-semibold">Bot hỗ trợ</h2>
              <p className="mt-2 text-sm" style={{ color: TEXT_MUTED }}>
                Cấu hình chatbot hỗ trợ khách hàng. API key có thể đặt trong <code className="rounded bg-white px-1.5 py-0.5 text-xs">.env</code> (biến CHATBOT_API_KEY) hoặc nhập bên dưới.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
              {/* Form API key */}
              <form action={saveBotApiKeyAction} className="grid gap-2">
                <label className="text-xs font-semibold" style={{ color: TEXT_MUTED }}>
                  API Key (OpenAI)
                </label>
                <div className="flex gap-3">
                  <input
                    className="h-10 flex-1 rounded-lg border px-3 text-sm outline-none text-gray-900"
                    defaultValue={String(supportBotApiKey?.value ?? "")}
                    name="value"
                    placeholder="sk-... hoặc để trống nếu dùng .env"
                    style={{ backgroundColor: INPUT_BG, borderColor: BORDER, minWidth: 280 }}
                    type="password"
                  />
                  <input name="key" type="hidden" value="support_bot_api_key" />
                  <button
                    className="inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold text-white transition-colors"
                    style={{ backgroundColor: SUCCESS_BG }}
                  >
                    Lưu
                  </button>
                </div>
              </form>

              {/* Form Model */}
              <form action={saveBotModelAction} className="grid gap-2">
                <label className="text-xs font-semibold" style={{ color: TEXT_MUTED }}>
                  Model
                </label>
                <div className="flex gap-3">
                  <input
                    className="h-10 flex-1 rounded-lg border px-3 text-sm outline-none text-gray-900"
                    defaultValue={String(supportBotModel?.value ?? "")}
                    name="value"
                    placeholder="gemini-2.0-flash / gpt-4o-mini ... (để trống = default)"
                    style={{ backgroundColor: INPUT_BG, borderColor: BORDER, minWidth: 280 }}
                  />
                  <input name="key" type="hidden" value="support_bot_model" />
                  <button
                    className="inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold text-white transition-colors"
                    style={{ backgroundColor: SUCCESS_BG }}
                  >
                    Lưu
                  </button>
                </div>
              </form>

              {/* Nút bật/tắt */}
              <form action={updateSettingAction} className="flex items-center gap-3">
                <span className="text-xs font-semibold" style={{ color: TEXT_MUTED }}>
                  Bật bot
                </span>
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

          {/* System Prompt */}
          <div className="border-t p-5" style={{ borderColor: BORDER }}>
            <form action={saveSystemPromptAction} className="grid gap-2">
              <label className="text-xs font-semibold" style={{ color: TEXT_MUTED }}>
                System Prompt / Quy tắc hội thoại
              </label>
              <p className="text-xs" style={{ color: TEXT_MUTED }}>
                Hướng dẫn cách bot trả lời. Để trống để dùng mặc định.
              </p>
              <textarea
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none text-gray-900"
                defaultValue={String(supportBotSystemPrompt?.value ?? "")}
                name="value"
                placeholder='Ví dụ: "Bạn là trợ lý bán hàng thân thiện. Trả lời ngắn gọn bằng tiếng Việt."'
                rows={4}
                style={{ backgroundColor: INPUT_BG, borderColor: BORDER, resize: "vertical" }}
              />
              <div>
                <button
                  className="inline-flex h-9 items-center justify-center rounded-lg px-4 text-sm font-semibold text-white transition-colors"
                  style={{ backgroundColor: SUCCESS_BG }}
                >
                  Lưu system prompt
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Test chat */}
        <section
          className="overflow-hidden rounded-lg border shadow-sm"
          style={{ backgroundColor: CARD_BG, borderColor: BORDER }}
        >
          <div className="p-5">
            <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
              Thử nghiệm
            </p>
            <h2 className="mt-1 text-xl font-semibold">Chat thử</h2>
            <p className="mt-2 text-sm" style={{ color: TEXT_MUTED }}>
              Gửi tin nhắn để kiểm tra bot hoạt động.
            </p>
          </div>
          <ChatManager />
        </section>

        {/* Lịch sử chat */}
        <section
          className="overflow-hidden rounded-lg border shadow-sm"
          style={{ backgroundColor: CARD_BG, borderColor: BORDER }}
        >
          <div className="flex items-center justify-between gap-4 border-b p-5" style={{ borderColor: BORDER }}>
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
                Dữ liệu
              </p>
              <h2 className="text-xl font-semibold">Lịch sử hội thoại</h2>
              <p className="mt-1 text-sm" style={{ color: TEXT_MUTED }}>
                {messages.total} tin nhắn
              </p>
            </div>
          </div>
          <div className="overflow-x-auto px-5 pb-3">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b" style={{ borderColor: BORDER, color: TEXT_MUTED }}>
                  <th className="w-[12%] py-3 pr-3 font-semibold">Vai trò</th>
                  <th className="w-[68%] py-3 pr-3 font-semibold">Nội dung</th>
                  <th className="w-[20%] py-3 font-semibold">Thời gian</th>
                </tr>
              </thead>
              <tbody>
                {messages.data.length > 0 ? (
                  messages.data.map((msg) => (
                    <tr
                      className="border-b align-top last:border-0"
                      key={msg.id}
                      style={{ borderColor: BORDER }}
                    >
                      <td className="py-4 pr-3">
                        <span
                          className="inline-block rounded px-2 py-0.5 text-xs font-semibold"
                          style={{
                            backgroundColor: msg.role === "user" ? SUCCESS_BG : "#ffffff",
                            color: msg.role === "user" ? "#ffffff" : "#9ca3af",
                          }}
                        >
                          {msg.role === "user" ? "User" : "Bot"}
                        </span>
                      </td>
                      <td className="max-w-xs py-4 pr-3">
                        <div className="flex items-start gap-2">
                          {msg.imageUrl && (
                            <img
                              src={msg.imageUrl}
                              alt=""
                              className="shrink-0 rounded"
                              style={{ width: 48, height: 48, objectFit: "cover" }}
                            />
                          )}
                          <span className="text-sm text-gray-700 whitespace-pre-wrap break-words">{msg.content}</span>
                        </div>
                      </td>
                      <td className="py-4 text-xs whitespace-nowrap" style={{ color: TEXT_MUTED }}>
                        {msg.createdAt
                          ? new Intl.DateTimeFormat("vi-VN", {
                              dateStyle: "short",
                              timeStyle: "short",
                            }).format(new Date(msg.createdAt))
                          : "-"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-10 text-center text-sm font-medium" style={{ color: TEXT_MUTED }} colSpan={3}>
                      Chưa có tin nhắn nào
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
