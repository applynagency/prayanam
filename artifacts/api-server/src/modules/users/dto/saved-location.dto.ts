import { IsString, IsNumber, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSavedLocationDto {
  @ApiProperty({ example: 'Home' })
  @IsString()
  label: string;

  @ApiPropertyOptional({ example: 'home', enum: ['home', 'work', 'other'] })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiProperty({ example: 'Block 12, Sector 18, Noida' })
  @IsString()
  address: string;

  @ApiProperty({ example: 28.5709 })
  @IsNumber()
  latitude: number;

  @ApiProperty({ example: 77.3219 })
  @IsNumber()
  longitude: number;
}
