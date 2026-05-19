import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AdminLoginDto {
  @ApiProperty({ example: '+911234567890' })
  @IsString()
  phone: string;

  @ApiProperty({ example: 'admin123' })
  @IsString()
  password: string;
}
