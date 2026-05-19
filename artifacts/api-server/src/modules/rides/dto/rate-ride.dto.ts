import { IsNumber, IsOptional, IsString, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RateRideDto {
  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @IsNumber() @Min(1) @Max(5) rating: number;

  @ApiPropertyOptional() @IsOptional() @IsString() comment?: string;
}
