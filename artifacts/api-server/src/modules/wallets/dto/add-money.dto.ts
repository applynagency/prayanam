import { IsNumber, IsPositive, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AddMoneyDto {
  @ApiProperty({ example: 500 }) @IsNumber() @IsPositive() amount: number;
  @ApiPropertyOptional({ example: 'UPI' }) @IsOptional() @IsString() paymentMethod?: string;
}
