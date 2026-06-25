import { apiRequest } from "@/shared/api/http-client";
import type { HeroContent } from "./types";

export const heroApi = {
  getHero(): Promise<HeroContent> {
    return apiRequest<HeroContent>("/storefront/hero");
  },
};
