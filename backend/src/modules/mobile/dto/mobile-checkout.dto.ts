import { IsEnum, IsOptional, IsString } from 'class-validator';

export class MobileCheckoutDto {
  @IsEnum(['qris', 'cod'])
  paymentMethod!: 'qris' | 'cod';

  @IsOptional()
  @IsString()
  notes?: string;
}
