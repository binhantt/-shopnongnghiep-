export interface HeroActionEntity {
  label: string;
  href: string;
  variant: 'primary' | 'secondary';
}

export interface HeroContentEntity {
  eyebrow: string;
  title: string;
  description: string;
  imageUrl: string | null;
  actions: HeroActionEntity[];
}
