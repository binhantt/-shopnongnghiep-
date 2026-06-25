export interface HeroAction {
  href: string;
  label: string;
  variant: "primary" | "secondary";
}

export interface HeroContent {
  actions: HeroAction[];
  description: string;
  eyebrow: string;
  imageUrl: null | string;
  title: string;
}
