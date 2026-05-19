import { IsString, IsNumber, IsEnum, IsOptional, IsPositive, IsDate } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCouponDto {
  @ApiProperty({ example: 'FIRST50' }) @IsString() code: string;
  @ApiProperty({ enum: ['FLAT', 'PERCENTAGE'] }) @IsEnum(['FLAT', 'PERCENTAGE']) type: 'FLAT' | 'PERCENTAGE';
  @ApiProperty({ example: 50 }) @IsNumber() @IsPositive() discount: number;
  @ApiPropertyOptional({ example: 100 }) @IsOptional() @IsNumber() minRideAmount?: number;
  @ApiPropertyOptional({ example: 1000 }) @IsOptional() @IsNumber() maxUses?: number;
  @ApiProperty({ example: '2025-12-31T23:59:59Z' })
  @Type(() => Date) expiresAt: Date;
}
