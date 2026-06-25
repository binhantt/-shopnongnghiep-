import { Inject, Injectable } from '@nestjs/common';
import type { HeroContentEntity } from '../../entities/hero.entity';
import { STOREFRONT_REPOSITORY } from '../../repositories/storefront-repository.port';
import type { StorefrontRepositoryPort } from '../../repositories/storefront-repository.port';
import type { GetHeroQuery } from '../get-hero.query';

@Injectable()
export class GetHeroHandler {
  constructor(
    @Inject(STOREFRONT_REPOSITORY)
    private readonly repo: StorefrontRepositoryPort,
  ) {}

  async execute(query: GetHeroQuery): Promise<HeroContentEntity> {
    void query;

    return (await this.repo.getHero()) ?? this.getFallbackHero();
  }

  private getFallbackHero(): HeroContentEntity {
    return {
      eyebrow: 'Sale routine làm đẹp mỗi ngày',
      title: 'Chọn mỹ phẩm dễ hơn, đẹp hơn, dùng với làn da của bạn.',
      description:
        'Mua serum, son, kem chống nắng và sản phẩm chăm sóc cá nhân theo từng danh mục rõ ràng, giá tốt và dễ thêm vào giỏ.',
      imageUrl: null,
      actions: [
        { label: 'Mua ngay', href: '#products', variant: 'primary' },
        { label: 'Xem danh mục', href: '#categories', variant: 'secondary' },
      ],
    };
  }
}
