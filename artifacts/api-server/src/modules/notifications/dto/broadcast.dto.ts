import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class BroadcastDto {
  @ApiProperty() @IsString() title: string;
  @ApiProperty() @IsString() body: string;
  @ApiPropertyOptional({ enum: ['all', 'riders', 'drivers'], default: 'all' })
  @IsOptional() @IsEnum(['all', 'riders', 'drivers']) target?: string;
}
