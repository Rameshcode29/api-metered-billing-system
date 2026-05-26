import {
  Body,
  Controller,
  Param,
  Post,
} from '@nestjs/common';

import { InvoicesService } from './invoices.service';
import { GenerateInvoiceDto } from './dto/generate-invoice.dto';

@Controller('internal/invoices')
export class InvoicesController {
  constructor(
    private readonly invoicesService: InvoicesService,
  ) {}

  @Post('generate')
  async generateInvoice(
    @Body() dto: GenerateInvoiceDto,
  ) {
    return this.invoicesService.generateInvoice(dto);
  }

  @Post(':invoiceId/pay')
  async markInvoicePaid(
    @Param('invoiceId') invoiceId: string,
  ) {
    return this.invoicesService.markInvoicePaid(
      invoiceId,
    );
  }

  @Post(':invoiceId/overrides')
  async applyOverride(
    @Param('invoiceId') invoiceId: string,

    @Body()
    dto: {
      amount: number;
      reason: string;
    },
  ) {
    return this.invoicesService.applyOverride(
      invoiceId,
      dto,
    );
  }
}