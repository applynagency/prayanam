import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsString, Min } from 'class-validator';

export class PresignUploadDto {
  @ApiProperty({ enum: ['profile', 'kyc', 'vehicle', 'aadhaar', 'rc', 'insurance'] })
  @IsString()
  category: string;

  @ApiProperty({ example: 'license.jpg' })
  @IsString()
  fileName: string;

  @ApiProperty({ example: 'image/jpeg' })
  @IsString()
  mimeType: string;

  @ApiProperty({ example: 1048576 })
  @IsNumber()
  @Min(1)
  sizeBytes: number;

  @ApiProperty({ enum: ['AADHAAR', 'RC', 'INSURANCE', 'LICENSE', 'PROFILE'], required: false })
  @IsString()
  docType?: string;
}
