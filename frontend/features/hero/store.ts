"use client";

import { create } from "zustand";
import { heroApi } from "./api";
import type { HeroContent } from "./types";

const fallbackHero: HeroContent = {
  actions: [
    { href: "#products", label: "Mua ngay", variant: "primary" },
    { href: "#organic", label: "Tìm hiểu thêm", variant: "secondary" },
  ],
  description: "GreenHarvest dua nong san huu co tu nong trai den ban an gia dinh.",
  eyebrow: "Truc tiep tu nong trai",
  imageUrl: null,
  title: "Tuoi ngon moi ngay, suc khoe tron ven.",
};

interface HeroState {
  hero: HeroContent;
  isLoading: boolean;
  message: string;
  loadHero(): Promise<void>;
}

export const useHeroStore = create<HeroState>((set) => ({
  hero: fallbackHero,
  isLoading: false,
  message: "",

  async loadHero() {
    set({ isLoading: true, message: "" });
    try {
      const hero = await heroApi.getHero();
      set({ hero, isLoading: false });
    } catch (error) {
      set({
        hero: fallbackHero,
        isLoading: false,
        message: error instanceof Error ? error.message : "Không tải được hero từ backend",
      });
    }
  },
}));
