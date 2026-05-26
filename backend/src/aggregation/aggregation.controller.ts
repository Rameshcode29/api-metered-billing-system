import { Controller, Post } from '@nestjs/common';
import { AggregationService } from './aggregation.service';

@Controller('internal/aggregation')
export class AggregationController {
  constructor(private readonly aggregationService: AggregationService) {}

  @Post('hourly')
  async runAggregation() {
    return this.aggregationService.aggregateHourlyUsage();
  }
}
