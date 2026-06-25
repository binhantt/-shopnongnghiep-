import type { CreateHeroDto } from '../dto/hero.dto';

export class CreateHeroCommand {
  constructor(readonly input: CreateHeroDto) {}
}
