import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GetUsageDto } from './dto/get-usage.dto';

@Injectable()
export class UsageService {
  constructor(private prisma: PrismaService) {}

  async getUsage(query: GetUsageDto) {
    const page = Number(query.page || 1);
    const limit = Number(query.limit || 10);

    const where: any = {
      customerId: query.customerId,
    };

    if (query.apiKeyId) {
      where.apiKeyId = query.apiKeyId;
    }

    if (query.startDate || query.endDate) {
      where.timestamp = {};

      if (query.startDate) {
        where.timestamp.gte = new Date(query.startDate);
      }

      if (query.endDate) {
        where.timestamp.lte = new Date(query.endDate);
      }
    }

    const [items, total] = await Promise.all([
      this.prisma.usageEvent.findMany({
        where,
        orderBy: {
          timestamp: 'desc',
        },
        skip: (page - 1) * limit,
        take: limit,
      }),

      this.prisma.usageEvent.count({ where }),
    ]);

    return {
      data: items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
