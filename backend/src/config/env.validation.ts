import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class EnvValidation {
  @IsString()
  @IsOptional()
  NODE_ENV?: string;

  @IsInt()
  @Min(1)
  PORT!: number;

  @IsString()
  MONGO_URI!: string;

  @IsString()
  JWT_ACCESS_SECRET!: string;

  @IsString()
  JWT_REFRESH_SECRET!: string;

  @IsString()
  JWT_ACCESS_EXPIRES_IN!: string;

  @IsString()
  JWT_REFRESH_EXPIRES_IN!: string;

  @IsString()
  @IsOptional()
  REDIS_HOST?: string;

  @IsInt()
  @Min(1)
  REDIS_PORT!: number;

  @IsString()
  @IsOptional()
  REDIS_PASSWORD?: string;

  @IsString()
  API_PREFIX!: string;

  @IsString()
  WEB_ORIGIN!: string;

  @IsString()
  UPLOAD_DESTINATION!: string;

  @IsString()
  UPLOAD_BASE_URL!: string;

  @IsIn(['true', 'false'])
  @IsOptional()
  SEED_ENABLED?: string;

  @IsIn(['true', 'false'])
  @IsOptional()
  QUEUE_ENABLED?: string;
}
