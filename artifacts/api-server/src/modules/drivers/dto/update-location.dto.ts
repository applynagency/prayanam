import { IsNumber, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateLocationDto {
  @ApiProperty({ example: 28.5709 }) @IsNumber() latitude: number;
  @ApiProperty({ example: 77.3219 }) @IsNumber() longitude: number;
  @ApiPropertyOptional({ example: 90 }) @IsOptional() @IsNumber() heading?: number;
}
