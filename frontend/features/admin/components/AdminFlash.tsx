const flashMessages: Record<string, string> = {
  "api-key-saved": "Đã lưu API key thành công.",
  "setting-updated": "Đã cập nhật cài đặt.",
  "system-prompt-saved": "Đã lưu system prompt thành công.",
  "model-saved": "Đã lưu model thành công.",
  "category-created": "Đã thêm danh mục thành công.",
  "category-deleted": "Đã xóa danh mục thành công.",
  "category-updated": "Đã sửa danh mục thành công.",
  "hero-updated": "Đã lưu hero backend thành công.",
  "order-cancel-created": "Đã lưu lý do hủy đơn.",
  "order-export-created": "Đã tạo phiếu xuất kho cho đơn hàng.",
  "order-return-created": "Đã lưu lý do trả hàng.",
  "order-tracking-created": "Đã thêm tracking giao hàng.",
  "order-updated": "Đã cập nhật đơn hàng.",
  "pay-manual-topup": "Đã cộng tiền thủ công vào ví Pay.",
  "product-created": "Đã thêm sản phẩm thành công.",
  "product-deleted": "Đã xóa sản phẩm thành công.",
  "product-updated": "Đã sửa sản phẩm thành công.",
  "user-deleted": "Đã xóa người dùng thành công.",
  "user-locked": "Đã khóa tài khoản người dùng.",
  "user-unlocked": "Đã mở khóa tài khoản người dùng.",
  "user-updated": "Đã sửa người dùng thành công.",
};

export function AdminFlash({ status }: Readonly<{ status?: string }>) {
  const message = status ? flashMessages[status] : undefined;

  if (!message) {
    return null;
  }

  return (
    <div
      className="rounded-xl border px-4 py-3 text-sm font-semibold"
      style={{
        backgroundColor: "#f0fdf4",
        borderColor: "#bbf7d0",
        color: "#16a34a",
      }}
    >
      {message}
    </div>
  );
}
