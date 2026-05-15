import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { FinancialReportDto } from './dto/financial-report.dto';
import { ReportsService } from './reports.service';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('financial')
  async financial(@Query() query: FinancialReportDto) {
    return {
      success: true,
      message: 'Financial report',
      data: await this.reportsService.getFinancialReport(query),
    };
  }
}
