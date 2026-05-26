import { Controller, Get, Param } from '@nestjs/common';
import { CustomersService } from './customers.service';

@Controller('internal/customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  async listCustomers() {
    return this.customersService.listCustomers();
  }

  @Get(':customerId/usage')
  async getCustomerUsage(
    @Param('customerId') customerId: string,
  ) {
    return this.customersService.getCustomerUsage(customerId);
  }

  @Get(':customerId/invoices')
  async getCustomerInvoices(
    @Param('customerId') customerId: string,
  ) {
    return this.customersService.getCustomerInvoices(customerId);
  }
}