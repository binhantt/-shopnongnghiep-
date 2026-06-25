import { apiRequest } from "@/shared/api/http-client";
import type { ChangePasswordInput, Profile, UpdateProfileInput } from "./types";

export const profileApi = {
  getMe(): Promise<Profile> {
    return apiRequest<Profile>("/users/me");
  },

  updateMe(input: UpdateProfileInput): Promise<Profile> {
    return apiRequest<Profile>("/users/me/profile", {
      method: "PATCH",
      body: input,
    });
  },

  changePassword(input: ChangePasswordInput): Promise<{ ok: true }> {
    return apiRequest<{ ok: true }>("/users/me/password", {
      method: "PATCH",
      body: input,
    });
  },
};
