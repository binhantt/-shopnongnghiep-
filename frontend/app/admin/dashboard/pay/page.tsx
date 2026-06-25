import { AdminFlash } from "@/features/admin/components/AdminFlash";
import { AdminSearchBox } from "@/features/admin/components/AdminSearchBox";
import { AdminStatusBadge } from "@/features/admin/components/AdminStatusBadge";
import { AdminTableShell } from "@/features/admin/components/AdminTableShell";
import { serverApiRequest } from "@/shared/api/server-api";
import { UserModal } from "../users/components/UserModal";
import { manualTopupAction } from "./actions";

interface AdminPayTransaction {
  id: string;
  type: string;
  amount: string;
  status: string;
  provider: string | null;
  description: string | null;
  externalReference?: string | null;
  createdAt: string;
}

interface AdminPayWallet {
  id: string;
  userId: string;
  balance: string;
  paymentCode: string;
  transactions: AdminPayTransaction[];
  user: {
    email: string;
    fullName: string;
    phone: string | null;
  };
}

type AdminPayPageProps = {
  searchParams?: Promise<{
    q?: string;
    status?: string;
  }>;
};

function formatMoney(value: number | string): string {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return String(value);
  return new Intl.NumberFormat("vi-VN", { currency: "VND", maximumFractionDigits: 0, style: "currency" }).format(amount);
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" }).format(new Date(value));
}

export default async function AdminPayPage({ searchParams }: Readonly<AdminPayPageProps>) {
  const resolvedSearchParams = await searchParams;
  const searchQuery = resolvedSearchParams?.q?.trim() ?? "";
  const walletsPath = searchQuery
    ? `/pay/admin/wallets?limit=100&q=${encodeURIComponent(searchQuery)}`
    : "/pay/admin/wallets?limit=100";
  const wallets = await serverApiRequest<AdminPayWallet[]>(walletsPath);
  const totalBalance = wallets.reduce((sum, wallet) => sum + Number(wallet.balance || 0), 0);
  const sePayTopups = wallets.reduce(
    (sum, wallet) => sum + wallet.transactions.filter((t) => t.provider?.includes("sepay")).length, 0,
  );

  return (
    <AdminTableShell subtitle="Pay" title="Quản lý ví Pay">
      <div className="grid min-w-0 gap-5">
        <AdminFlash status={resolvedSearchParams?.status} />

        <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <p className="text-xs font-semibold uppercase text-green-600">
                Đối soát nạp tiền
              </p>
              <h2 className="mt-1 text-2xl font-semibold text-gray-900">Ví người dùng và giao dịch nạp</h2>
              <p className="mt-2 text-sm text-gray-500">
                Admin kiểm tra ai đã nạp tiền qua SePay, xem mã ví và cộng tiền thủ công khi cần đối soát.
              </p>
            </div>
          </div>
          <div className="grid border-t border-gray-200 sm:grid-cols-3">
            <PayStat label="Tổng ví" value={wallets.length} />
            <PayStat label="Tổng số dư" value={formatMoney(totalBalance)} />
            <PayStat label="Giao dịch SePay" value={sePayTopups} />
          </div>
        </section>

        <section className="min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-gray-200 p-5">
            <div>
              <p className="text-xs font-semibold uppercase text-green-600">
                Danh sách ví
              </p>
              <h2 className="text-xl font-semibold text-gray-900">Người dùng đã có ví Pay</h2>
            </div>
            <AdminStatusBadge tone="accent">{wallets.length} ví</AdminStatusBadge>
          </div>
          <div className="border-b border-gray-200 p-5">
            <AdminSearchBox embedded initialQuery={searchQuery} key={searchQuery} placeholder="Tìm theo tên, email, số điện thoại hoặc mã ví..." />
          </div>
          <div className="min-w-0 overflow-x-auto px-5 pb-3">
            <table className="w-full min-w-[1040px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="py-3 pr-3 font-semibold">Người dùng</th>
                  <th className="py-3 pr-3 font-semibold">Mã ví</th>
                  <th className="py-3 pr-3 font-semibold">Số dư</th>
                  <th className="py-3 pr-3 font-semibold">Giao dịch gần nhất</th>
                  <th className="py-3 font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {wallets.length ? (
                  wallets.map((wallet) => <PayWalletRow key={wallet.id} wallet={wallet} />)
                ) : (
                  <tr>
                    <td className="py-10 text-center text-sm font-medium text-gray-500" colSpan={5}>
                      {searchQuery ? "Không tìm thấy ví Pay" : "Chưa có ví Pay nào"}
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

function PayStat({ label, value }: Readonly<{ label: string; value: number | string }>) {
  return (
    <div className="border-b border-gray-200 px-5 py-4 sm:border-r sm:last:border-r-0">
      <p className="text-xs font-semibold uppercase text-gray-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}

function PayWalletRow({ wallet }: Readonly<{ wallet: AdminPayWallet }>) {
  const latestTransaction = wallet.transactions[0];

  return (
    <tr className="border-b border-gray-200 align-top last:border-0">
      <td className="py-4 pr-3">
        <p className="font-semibold text-gray-900">{wallet.user.fullName}</p>
        <p className="mt-1 text-xs text-gray-500">{wallet.user.email}</p>
        <p className="mt-1 text-xs text-gray-500">{wallet.user.phone ?? "Chưa có số điện thoại"}</p>
      </td>
      <td className="py-4 pr-3">
        <AdminStatusBadge tone="accent">{wallet.paymentCode}</AdminStatusBadge>
        <p className="mt-2 text-xs text-gray-500">{wallet.userId}</p>
      </td>
      <td className="py-4 pr-3 font-semibold text-gray-900">{formatMoney(wallet.balance)}</td>
      <td className="py-4 pr-3">
        {latestTransaction ? (
          <div>
            <p className="font-semibold text-gray-900">{formatMoney(latestTransaction.amount)}</p>
            <p className="mt-1 text-xs text-gray-500">
              {latestTransaction.provider ?? "ví"} - {latestTransaction.type} - {latestTransaction.status}
            </p>
            <p className="mt-1 line-clamp-2 text-xs text-gray-500">{latestTransaction.description ?? "Không có mô tả"}</p>
            <p className="mt-1 text-xs text-gray-400">{formatDate(latestTransaction.createdAt)}</p>
          </div>
        ) : (
          <span className="text-gray-500">Chưa có giao dịch</span>
        )}
      </td>
      <td className="py-4">
        <div className="flex flex-wrap gap-2">
          <UserModal
            subtitle="Cộng tiền thủ công"
            title={wallet.user.fullName}
            triggerClassName="inline-flex h-9 min-w-24 items-center justify-center rounded-lg border border-gray-200 px-3 text-xs font-semibold text-gray-700 hover:bg-gray-100"
            triggerLabel="Cộng tiền"
          >
            <ManualTopupForm wallet={wallet} />
          </UserModal>
          <UserModal
            subtitle="Lịch sử ví"
            title={wallet.paymentCode}
            triggerClassName="inline-flex h-9 min-w-24 items-center justify-center rounded-lg bg-green-600 px-3 text-xs font-semibold text-white"
            triggerLabel="Lịch sử"
          >
            <WalletTransactions transactions={wallet.transactions} userName={wallet.user.fullName} />
          </UserModal>
        </div>
      </td>
    </tr>
  );
}

function ManualTopupForm({ wallet }: Readonly<{ wallet: AdminPayWallet }>) {
  return (
    <form action={manualTopupAction} className="mt-4 grid gap-4">
      <input name="userId" type="hidden" value={wallet.userId} />
      <div className="rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-500">
        <p className="font-semibold text-gray-900">{wallet.user.fullName}</p>
        <p className="mt-1">{wallet.user.email}</p>
        <p className="mt-1">Mã ví: {wallet.paymentCode}</p>
        <p className="mt-1">Số dư hiện tại: {formatMoney(wallet.balance)}</p>
      </div>
      <label>
        <span className="text-sm font-semibold text-gray-500">Số tiền cần cộng</span>
        <input
          className="mt-1 h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none text-gray-900"
          min={1000}
          name="amount"
          required
          step={1000}
          type="number"
        />
      </label>
      <label>
        <span className="text-sm font-semibold text-gray-500">Ghi chú đối soát</span>
        <textarea
          className="mt-1 h-24 w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none text-gray-900"
          defaultValue={`Admin cộng tiền thủ công cho ${wallet.paymentCode}`}
          name="description"
          required
        />
      </label>
      <div className="flex justify-end">
        <button className="inline-flex h-10 min-w-36 items-center justify-center rounded-lg bg-green-600 px-4 text-sm font-semibold text-white">
          Cộng tiền vào ví
        </button>
      </div>
    </form>
  );
}

function WalletTransactions({ transactions, userName }: Readonly<{ transactions: AdminPayTransaction[]; userName: string }>) {
  return (
    <div className="mt-4">
      <p className="mb-3 text-sm font-semibold text-gray-700">Người dùng: {userName}</p>
      <div className="divide-y divide-gray-200">
      {transactions.length ? (
        transactions.map((transaction) => (
          <div className="py-3 text-sm first:pt-0" key={transaction.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-gray-900">{transaction.description ?? "Giao dịch ví"}</p>
                <p className="mt-1 text-xs text-gray-500">
                  {transaction.provider ?? "ví"} - {transaction.type} - {transaction.status}
                </p>
                {transaction.externalReference ? (
                  <p className="mt-1 text-xs text-gray-400">Ref: {transaction.externalReference}</p>
                ) : null}
              </div>
              <p className="shrink-0 font-semibold text-gray-900">{formatMoney(transaction.amount)}</p>
            </div>
            <p className="mt-1 text-xs text-gray-400">{formatDate(transaction.createdAt)}</p>
          </div>
        ))
      ) : (
        <p className="py-4 text-sm text-gray-500">Chưa có giao dịch ví.</p>
      )}
      </div>
    </div>
  );
}
