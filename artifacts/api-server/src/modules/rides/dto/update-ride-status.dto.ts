import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateRideStatusDto {
  @ApiProperty({ enum: ['ACCEPTED', 'ARRIVED', 'STARTED', 'COMPLETED', 'CANCELLED'] })
  @IsEnum(['ACCEPTED', 'ARRIVED', 'STARTED', 'COMPLETED', 'CANCELLED'])
  status: string;

  @ApiPropertyOptional() @IsOptional() @IsString() note?: string;
}
