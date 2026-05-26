import { Controller, Get, Query } from '@nestjs/common';
import { UsageService } from './usage.service';
import { GetUsageDto } from './dto/get-usage.dto';

@Controller('v1/usage')
export class UsageController {
  constructor(private readonly usageService: UsageService) {}

  @Get()
  getUsage(@Query() query: GetUsageDto) {
    return this.usageService.getUsage(query);
  }
}
