import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { EventsModule } from './events/events.module';
// import { PrismaModule } from './prisma/prisma.module';
import { UsageModule } from './usage/usage.module';
import { AggregationModule } from './aggregation/aggregation.module';
import { InvoicesModule } from './invoices/invoices.module';
import { CustomersModule } from './customers/customers.module';

@Module({
  imports: [EventsModule, UsageModule, AggregationModule, InvoicesModule, CustomersModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
