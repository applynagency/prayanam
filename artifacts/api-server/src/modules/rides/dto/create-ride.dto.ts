import { IsString, IsNumber, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRideDto {
  @ApiProperty() @IsString() pickupAddress: string;
  @ApiProperty() @IsNumber() pickupLat: number;
  @ApiProperty() @IsNumber() pickupLng: number;
  @ApiProperty() @IsString() dropAddress: string;
  @ApiProperty() @IsNumber() dropLat: number;
  @ApiProperty() @IsNumber() dropLng: number;

  @ApiPropertyOptional({ enum: ['BIKE', 'AUTO', 'CAB', 'PARCEL'], default: 'BIKE' })
  @IsOptional() @IsEnum(['BIKE', 'AUTO', 'CAB', 'PARCEL']) rideType?: string;

  @ApiPropertyOptional({ enum: ['CASH', 'WALLET', 'UPI'], default: 'CASH' })
  @IsOptional() @IsEnum(['CASH', 'WALLET', 'UPI']) paymentMethod?: string;

  @ApiPropertyOptional() @IsOptional() @IsString() couponCode?: string;
}
