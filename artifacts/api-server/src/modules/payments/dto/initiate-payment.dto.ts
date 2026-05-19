import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class InitiatePaymentDto {
  @ApiProperty() @IsString() rideId: string;
  @ApiProperty({ enum: ['WALLET', 'UPI', 'CARD'] }) @IsEnum(['WALLET', 'UPI', 'CARD']) method: string;

  @ApiPropertyOptional({ description: 'Idempotency key to prevent duplicate charges' })
  @IsOptional()
  @IsString()
  idempotencyKey?: string;
}
