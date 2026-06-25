import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { Abac } from '../../identity/guards/abac.decorator';
import { AbacGuard } from '../../identity/guards/abac.guard';
import { CreateHeroCommand } from '../commands/create-hero.command';
import { CreateHeroHandler } from '../commands/handlers/create-hero.handler';
import type { CreateHeroDto } from '../dto/hero.dto';
import type { HeroContentEntity } from '../entities/hero.entity';
import { CreateHeroPipe } from '../pipes/hero-body.pipe';
import { GetHeroHandler } from '../queries/handlers/get-hero.handler';
import { GetHeroQuery } from '../queries/get-hero.query';

@Controller('storefront')
export class StorefrontController {
  constructor(
    private readonly createHeroHandler: CreateHeroHandler,
    private readonly getHeroHandler: GetHeroHandler,
  ) {}

  @Get('hero')
  getHero(): Promise<HeroContentEntity> {
    return this.getHeroHandler.execute(new GetHeroQuery());
  }

  @Post('hero')
  @UseGuards(AbacGuard)
  @Abac('create', 'storefront')
  createHero(
    @Body(CreateHeroPipe) body: CreateHeroDto,
  ): Promise<HeroContentEntity> {
    return this.createHeroHandler.execute(new CreateHeroCommand(body));
  }

  @Patch('hero')
  @UseGuards(AbacGuard)
  @Abac('create', 'storefront')
  updateHero(
    @Body(CreateHeroPipe) body: CreateHeroDto,
  ): Promise<HeroContentEntity> {
    return this.createHeroHandler.execute(new CreateHeroCommand(body));
  }
}
