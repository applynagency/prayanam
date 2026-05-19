import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import * as crypto from 'crypto';

const ALLOWED_MIME: Record<string, string[]> = {
  profile: ['image/jpeg', 'image/png', 'image/webp'],
  kyc: ['image/jpeg', 'image/png', 'application/pdf'],
  vehicle: ['image/jpeg', 'image/png', 'application/pdf'],
};

@Injectable()
export class S3Service {
  private readonly logger = new Logger(S3Service.name);
  private client: S3Client | null = null;

  constructor(private readonly config: ConfigService) {
    const accessKeyId = config.get<string>('aws.accessKeyId');
    const secretAccessKey = config.get<string>('aws.secretAccessKey');
    if (accessKeyId && secretAccessKey) {
      this.client = new S3Client({
        region: config.get('aws.region'),
        credentials: { accessKeyId, secretAccessKey },
      });
    }
  }

  validateUpload(category: string, mimeType: string, sizeBytes: number): void {
    const allowed = ALLOWED_MIME[category] || ALLOWED_MIME.kyc;
    if (!allowed.includes(mimeType)) {
      throw new BadRequestException(`MIME type ${mimeType} not allowed for ${category}`);
    }
    const maxMb = this.config.get<number>('aws.maxFileSizeMb', 10);
    if (sizeBytes > maxMb * 1024 * 1024) {
      throw new BadRequestException(`File exceeds ${maxMb}MB limit`);
    }
  }

  async getPresignedUploadUrl(
    userId: string,
    category: string,
    fileName: string,
    mimeType: string,
    sizeBytes: number,
  ): Promise<{ uploadUrl: string; fileKey: string; publicUrl: string; scanHook: string }> {
    this.validateUpload(category, mimeType, sizeBytes);

    if (!this.client) {
      const mockKey = `mock/${userId}/${category}/${fileName}`;
      return {
        uploadUrl: `https://mock-s3.local/upload?key=${mockKey}`,
        fileKey: mockKey,
        publicUrl: `https://mock-s3.local/${mockKey}`,
        scanHook: '/api/upload/scan-callback',
      };
    }

    const bucket = this.config.get<string>('aws.s3Bucket');
    const ext = fileName.split('.').pop() || 'bin';
    const fileKey = `uploads/${userId}/${category}/${crypto.randomUUID()}.${ext}`;

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: fileKey,
      ContentType: mimeType,
    });

    const uploadUrl = await getSignedUrl(this.client, command, { expiresIn: 900 });
    const region = this.config.get('aws.region');
    const publicUrl = `https://${bucket}.s3.${region}.amazonaws.com/${fileKey}`;

    return {
      uploadUrl,
      fileKey,
      publicUrl,
      scanHook: '/api/upload/scan-callback',
    };
  }

  /** Hook endpoint structure for virus scanning pipeline integration */
  async markScanPending(fileKey: string): Promise<{ fileKey: string; status: string }> {
    this.logger.log(`Scan queued for ${fileKey}`);
    return { fileKey, status: 'SCAN_PENDING' };
  }
}
