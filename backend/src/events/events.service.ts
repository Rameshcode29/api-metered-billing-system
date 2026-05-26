import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async ingestEvents(events: any[]) {
    let inserted = 0;
    let duplicates = 0;

    for (const event of events) {
      try {
        await this.prisma.usageEvent.create({
          data: {
            requestId: event.requestId,
            customerId: event.customerId,
            apiKeyId: event.apiKeyId,
            endpoint: event.endpoint,
            unitsConsumed: event.unitsConsumed,
            timestamp: new Date(event.timestamp),
          },
        });

        inserted++;
      } catch (error) {
        duplicates++;
      }
    }

    return {
      inserted,
      duplicates,
    };
  }
}