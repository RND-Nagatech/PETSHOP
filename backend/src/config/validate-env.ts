import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { EnvValidation } from './env.validation';

export function validateEnv(config: Record<string, unknown>) {
  const transformed = {
    ...config,
    PORT: Number(config.PORT ?? 3000),
    REDIS_PORT: Number(config.REDIS_PORT ?? 6379),
  };

  const validated = plainToInstance(EnvValidation, transformed, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validated, { skipMissingProperties: false });

  if (errors.length > 0) {
    throw new Error(`Environment validation error: ${JSON.stringify(errors)}`);
  }

  return transformed;
}
