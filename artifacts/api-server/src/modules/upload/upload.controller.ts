import { Body, Controller, Post, UseGuards, SetMetadata } from '@nestjs/common';
import { IS_PUBLIC_KEY } from '../../guards/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { PrismaService } from '../../prisma/prisma.service';
import { S3Service } from './s3.service';
import { PresignUploadDto } from './dto/presign-upload.dto';
@ApiTags('Upload')
@Controller('upload')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT')
export class UploadController {
  constructor(
    private readonly s3: S3Service,
    private readonly prisma: PrismaService,
  ) {}

  @Post('presign')
  @ApiOperation({ summary: 'Get presigned S3 upload URL' })
  async presign(@CurrentUser('id') userId: string, @Body() dto: PresignUploadDto) {
    const result = await this.s3.getPresignedUploadUrl(
      userId,
      dto.category,
      dto.fileName,
      dto.mimeType,
      dto.sizeBytes,
    );

    if (dto.category === 'kyc' || ['aadhaar', 'rc', 'insurance'].includes(dto.category)) {
      const driver = await this.prisma.driver.findUnique({ where: { userId } });
      if (driver && dto.docType) {
        await this.prisma.driverDocument.create({
          data: {
            driverId: driver.id,
            docType: dto.docType,
            fileUrl: result.publicUrl,
          },
        });
      }
    }

    if (dto.category === 'profile') {
      await this.prisma.user.update({
        where: { id: userId },
        data: { avatar: result.publicUrl },
      });
    }

    return result;
  }

  @Post('scan-callback')
  @SetMetadata(IS_PUBLIC_KEY, true)
  @ApiOperation({ summary: 'Virus scan webhook hook (integrate ClamAV/Lambda)' })
  async scanCallback(@Body() body: { fileKey: string; clean: boolean }) {
    await this.s3.markScanPending(body.fileKey);
    return { received: true, clean: body.clean };
  }
}
