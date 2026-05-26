import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async listCustomers() {
    return this.prisma.customer.findMany({
      include: {
        apiKeys: true,
        invoices: true,
      },
    });
  }

  async getCustomerUsage(customerId: string) {
    return this.prisma.usageWindow.findMany({
      where: {
        customerId,
      },

      orderBy: {
        windowStart: 'desc',
      },
    });
  }

  async getCustomerInvoices(customerId: string) {
    return this.prisma.invoice.findMany({
      where: {
        customerId,
      },

      include: {
        lineItems: true,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
