import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AggregationService {
  constructor(private prisma: PrismaService) {}

  async aggregateHourlyUsage() {
    const events = await this.prisma.usageEvent.findMany({
      where: {
        aggregated: false,
      },
      orderBy: {
        timestamp: 'asc',
      },
    });

    const grouped: Record<string, number> = {};

    for (const event of events) {
      const hourStart = new Date(event.timestamp);

      hourStart.setMinutes(0, 0, 0);

      const key = `${event.customerId}-${event.apiKeyId}-${hourStart.toISOString()}`;

      grouped[key] = (grouped[key] || 0) + event.unitsConsumed;
    }

    for (const key of Object.keys(grouped)) {
      const [customerId, apiKeyId, windowStart] = key.split('-');

      await this.prisma.usageWindow.upsert({
        where: {
          customerId_apiKeyId_windowStart: {
            customerId,
            apiKeyId,
            windowStart: new Date(windowStart),
          },
        },

        update: {
          totalUnits: {
            increment: grouped[key],
          },
        },

        create: {
          customerId,
          apiKeyId,
          windowStart: new Date(windowStart),
          totalUnits: grouped[key],
        },
      });
    }

    await this.prisma.usageEvent.updateMany({
      where: {
        aggregated: false,
      },

      data: {
        aggregated: true,
      },
    });

    return {
  success: true,
  message: 'Aggregation completed successfully',
  processedEvents: events.length,
  generatedWindows: Object.keys(grouped).length,
};
}
}
