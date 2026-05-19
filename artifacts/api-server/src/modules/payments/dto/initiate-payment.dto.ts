import { IsString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class InitiatePaymentDto {
  @ApiProperty() @IsString() rideId: string;
  @ApiProperty({ enum: ['WALLET', 'UPI', 'CARD'] }) @IsEnum(['WALLET', 'UPI', 'CARD']) method: string;
}
