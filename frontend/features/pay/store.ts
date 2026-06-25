"use client";

import { create } from "zustand";
import { payApi } from "./api";
import type { PayWallet, ReconcileTopupInput, TopupInput } from "./types";

const WAITING_BANK_MESSAGE = "\u0110ang \u0111\u1ee3i ng\u00e2n h\u00e0ng x\u00e1c nh\u1eadn giao d\u1ecbch";
const TOPUP_SUCCESS_MESSAGE = "N\u1ea1p ti\u1ec1n th\u00e0nh c\u00f4ng";

interface PayState {
  isLoading: boolean;
  message: string;
  wallet: PayWallet | null;
  loadWallet(): Promise<void>;
  reconcile(input: ReconcileTopupInput): Promise<boolean>;
  topup(input: TopupInput): Promise<boolean>;
}

export const usePayStore = create<PayState>((set) => ({
  isLoading: false,
  message: "",
  wallet: null,

  async loadWallet() {
    set({ isLoading: true, message: "" });
    try {
      const wallet = await payApi.getMine();
      set({ isLoading: false, wallet });
    } catch (error) {
      set({
        isLoading: false,
        message: error instanceof Error ? error.message : "Không tải được ví thanh toán",
      });
    }
  },

  async reconcile(input) {
    set({ isLoading: true, message: "Đang kiểm tra giao dịch từ SePay..." });
    try {
      const result = await payApi.reconcile(input);
      set({
        isLoading: false,
        message: result.matched ? TOPUP_SUCCESS_MESSAGE : WAITING_BANK_MESSAGE,
        wallet: result.wallet,
      });

      return result.matched;
    } catch {
      set({
        isLoading: false,
        message: WAITING_BANK_MESSAGE,
      });

      return false;
    }
  },

  async topup(input) {
    set({ isLoading: true, message: "Đang nạp tiền..." });
    try {
      const wallet = await payApi.topup(input);
      set({ isLoading: false, message: TOPUP_SUCCESS_MESSAGE, wallet });
      return true;
    } catch (error) {
      set({
        isLoading: false,
        message: error instanceof Error ? error.message : "Không nạp được tiền",
      });
      return false;
    }
  },
}));
