import { SetMetadata } from '@nestjs/common';
import { AbacAction } from '../types/abac.types';

export const ABAC_META = 'ABAC_META';

export const Abac = (action: AbacAction, resource: string) => {
  return SetMetadata(ABAC_META, { action, resource });
};
