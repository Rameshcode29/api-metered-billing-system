import { Body, Controller, Post } from '@nestjs/common';

import { CreateEventDto } from './dto/create-event.dto';
import { EventsService } from './events.service';

@Controller('v1/events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  async ingest(@Body() body: CreateEventDto) {
    return this.eventsService.ingestEvents(body.events);
  }
}