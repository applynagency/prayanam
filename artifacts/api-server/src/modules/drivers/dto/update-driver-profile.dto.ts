import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateDriverProfileDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() vehicleNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() vehicleModel?: string;
  @ApiPropertyOptional({ enum: ['BIKE', 'AUTO', 'CAB', 'PARCEL'] })
  @IsOptional() @IsEnum(['BIKE', 'AUTO', 'CAB', 'PARCEL']) vehicleType?: string;
}
