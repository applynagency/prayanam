import { IsString, IsMobilePhone, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendOtpDto {
  @ApiProperty({ example: '+919876543210', description: 'Phone number with country code' })
  @IsString()
  phone: string;

  @ApiPropertyOptional({ enum: ['RIDER', 'DRIVER'], default: 'RIDER' })
  @IsOptional()
  @IsEnum(['RIDER', 'DRIVER'])
  role?: 'RIDER' | 'DRIVER';

  @ApiPropertyOptional({ description: 'Device ID for session tracking' })
  @IsOptional()
  @IsString()
  deviceId?: string;
}
