import { IsDateString, IsIn } from 'class-validator';

export class FinancialReportDto {
  @IsDateString()
  startDate!: string;

  @IsDateString()
  endDate!: string;

  @IsIn(['summary', 'detail'])
  type!: 'summary' | 'detail';
}
