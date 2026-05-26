import {
  IsArray,
  IsDateString,
  IsInt,
  IsString,
  ValidateNested,
} from 'class-validator';

import { Type } from 'class-transformer';

class EventItemDto {
  @IsString()
  requestId!: string;

  @IsString()
  customerId!: string;

  @IsString()
  apiKeyId!: string;

  @IsString()
  endpoint!: string;

  @IsInt()
  unitsConsumed!: number;

  @IsDateString()
  timestamp!: string;
}

export class CreateEventDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EventItemDto)
  events!: EventItemDto[];
}