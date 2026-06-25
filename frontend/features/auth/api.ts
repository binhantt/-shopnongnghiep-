import { apiRequest } from "@/shared/api/http-client";
import type { AuthResponse, GoogleLoginInput, LoginInput, RegisterInput } from "./types";

export const authApi = {
  login(input: LoginInput): Promise<AuthResponse> {
    return apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: input,
    });
  },

  register(input: RegisterInput): Promise<AuthResponse> {
    return apiRequest<AuthResponse>("/auth/register", {
      method: "POST",
      body: input,
    });
  },

  loginWithGoogle(input: GoogleLoginInput): Promise<AuthResponse> {
    return apiRequest<AuthResponse>("/auth/google", {
      method: "POST",
      body: input,
    });
  },

  logout(): Promise<{ ok: true }> {
    return apiRequest<{ ok: true }>("/auth/logout", { method: "POST" });
  },
};
