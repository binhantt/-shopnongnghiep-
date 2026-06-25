import { apiRequest } from "@/shared/api/http-client";
import type {
  PaymentGatewayCheckout,
  PaymentGatewayCheckoutInput,
  PayQrConfig,
  PayTopupIntent,
  PayTopupIntentInput,
  PayWallet,
  ReconcileTopupInput,
  ReconcileTopupResult,
  RefreshPayTopupIntentInput,
  TopupInput,
} from "./types";

export const payApi = {
  getMine(): Promise<PayWallet> {
    return apiRequest<PayWallet>("/pay/me");
  },

  getQrConfig(): Promise<PayQrConfig> {
    return apiRequest<PayQrConfig>("/pay/qr-config");
  },

  createTopupIntent(input: PayTopupIntentInput): Promise<PayTopupIntent> {
    return apiRequest<PayTopupIntent>("/pay/me/topup-intents", {
      body: input,
      method: "POST",
      retry: { attempts: 3, baseDelayMs: 300, maxDelayMs: 2000 },
    });
  },

  refreshTopupIntent(input: RefreshPayTopupIntentInput): Promise<PayTopupIntent> {
    return apiRequest<PayTopupIntent>("/pay/me/topup-intents/refresh", {
      body: input,
      method: "POST",
      retry: { attempts: 3, baseDelayMs: 300, maxDelayMs: 2000 },
    });
  },

  createGatewayCheckout(input: PaymentGatewayCheckoutInput): Promise<PaymentGatewayCheckout> {
    return apiRequest<PaymentGatewayCheckout>("/pay/gateway/checkout", {
      body: input,
      method: "POST",
    });
  },

  topup(input: TopupInput): Promise<PayWallet> {
    return apiRequest<PayWallet>("/pay/me/topups", {
      body: input,
      method: "POST",
    });
  },

  reconcile(input: ReconcileTopupInput): Promise<ReconcileTopupResult> {
    return apiRequest<ReconcileTopupResult>("/pay/me/reconcile", {
      body: input,
      method: "POST",
    });
  },
};
