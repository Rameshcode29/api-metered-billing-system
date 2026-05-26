import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

import { GenerateInvoiceDto } from './dto/generate-invoice.dto';
import { CreateCreditDto } from './dto/create-credit.dto';
import { CreateOverrideDto } from './dto/create-override.dto';

@Injectable()
export class InvoicesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async generateInvoice(dto: GenerateInvoiceDto) {
    const usageWindows =
      await this.prisma.usageWindow.findMany({
        where: {
          customerId: dto.customerId,

          windowStart: {
            gte: new Date(dto.periodStart),
            lte: new Date(dto.periodEnd),
          },
        },
      });

    const totalUnits = usageWindows.reduce(
      (sum, window) => sum + window.totalUnits,
      0,
    );

    let subtotal = 0;

    let remainingUnits = totalUnits;

    // First 10k free
    const freeTier = Math.min(
      remainingUnits,
      10000,
    );

    remainingUnits -= freeTier;

    // Next 90k at $0.001
    if (remainingUnits > 0) {
      const tier2Units = Math.min(
        remainingUnits,
        90000,
      );

      subtotal += tier2Units * 0.001;

      remainingUnits -= tier2Units;
    }

    // Beyond 100k at $0.0005
    if (remainingUnits > 0) {
      subtotal += remainingUnits * 0.0005;
    }

    const tax = subtotal * 0.18;

    const total = subtotal + tax;

    return this.prisma.invoice.create({
      data: {
        customerId: dto.customerId,

        periodStart: new Date(
          dto.periodStart,
        ),

        periodEnd: new Date(
          dto.periodEnd,
        ),

        subtotal,
        tax,
        total,

        lineItems: {
          create: [
            {
              description:
                'API Usage Charges',

              units: totalUnits,

              unitPrice:
                totalUnits > 0
                  ? subtotal / totalUnits
                  : 0,

              amount: subtotal,
            },
          ],
        },
      },

      include: {
        lineItems: true,
      },
    });
  }

  async markInvoicePaid(invoiceId: string) {
  const invoice = await this.prisma.invoice.findUnique({
    where: {
      id: invoiceId,
    },
  });

  if (!invoice) {
    throw new NotFoundException('Invoice not found');
  }

  await this.prisma.invoice.update({
    where: {
      id: invoiceId,
    },

    data: {
      status: 'paid',
    },
  });

  return {
    success: true,
    message: 'Invoice marked as paid',
  };
}

  async applyCredit(
    invoiceId: string,
    dto: CreateCreditDto,
  ) {
    if (dto.amount === undefined || !dto.reason) {
      throw new BadRequestException(
        'Amount and reason are required',
      );
    }

    const invoice =
      await this.prisma.invoice.findUnique({
        where: {
          id: invoiceId,
        },
      });

    if (!invoice) {
      throw new NotFoundException(
        'Invoice not found',
      );
    }

    const updatedSubtotal =
      invoice.subtotal - dto.amount;

    const updatedTax =
      updatedSubtotal * 0.18;

    const updatedTotal =
      updatedSubtotal + updatedTax;

    const updatedInvoice =
      await this.prisma.invoice.update({
        where: {
          id: invoiceId,
        },

        data: {
          subtotal: updatedSubtotal,
          tax: updatedTax,
          total: updatedTotal,

          credits: {
            create: {
              customerId:
                invoice.customerId,

              amount: dto.amount,

              reason: dto.reason,
            },
          },
        },

        include: {
          credits: true,
        },
      });

    return updatedInvoice;
  }

  async applyOverride(
    invoiceId: string,
    dto: CreateOverrideDto,
  ) {
    if (!dto.amount || !dto.reason) {
      throw new BadRequestException(
        'Amount and reason are required',
      );
    }

    const invoice =
      await this.prisma.invoice.findUnique({
        where: {
          id: invoiceId,
        },
      });

    if (!invoice) {
      throw new NotFoundException(
        'Invoice not found',
      );
    }

    const updatedSubtotal =
      invoice.subtotal + dto.amount;

    const updatedTax =
      updatedSubtotal * 0.18;

    const updatedTotal =
      updatedSubtotal + updatedTax;

    const updatedInvoice =
      await this.prisma.invoice.update({
        where: {
          id: invoiceId,
        },

        data: {
          subtotal: updatedSubtotal,
          tax: updatedTax,
          total: updatedTotal,

          overrides: {
            create: {
              amount: dto.amount,
              reason: dto.reason,
            },
          },
        },

        include: {
          overrides: true,
        },
      });

    return updatedInvoice;
  }
}