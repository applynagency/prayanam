import { IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class EstimateFareDto {
  @ApiProperty({ example: 28.5709 }) @IsNumber() pickupLat: number;
  @ApiProperty({ example: 77.3219 }) @IsNumber() pickupLng: number;
  @ApiProperty({ example: 28.4954 }) @IsNumber() dropLat: number;
  @ApiProperty({ example: 77.0888 }) @IsNumber() dropLng: number;
}
