import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export type UploadType =
  | 'avatar'
  | 'medical-record'
  | 'lab-result'
  | 'prescription'
  | 'document';

interface UploadResult {
  url: string;
  key: string;
}

@Injectable()
export class R2Service {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly publicUrl: string;

  constructor(private configService: ConfigService) {
    const accountId = this.configService.get<string>('R2_ACCOUNT_ID');
    const accessKeyId = this.configService.get<string>('R2_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>(
      'R2_SECRET_ACCESS_KEY',
    );

    this.bucketName =
      this.configService.get<string>('R2_BUCKET_NAME') ||
      'billiant-medical-files';
    this.publicUrl =
      this.configService.get<string>('R2_PUBLIC_URL') || '';

    this.s3Client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: accessKeyId || '',
        secretAccessKey: secretAccessKey || '',
      },
    });
  }

  /**
   * Generate a unique file key
   */
  private generateFileKey(
    type: UploadType,
    userId: string,
    filename: string,
  ): string {
    const timestamp = Date.now();
    const sanitized = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
    return `${type}/${userId}/${timestamp}-${sanitized}`;
  }

  /**
   * Upload a file to R2
   */
  async uploadFile(
    buffer: Buffer,
    filename: string,
    contentType: string,
    type: UploadType,
    userId: string,
    metadata?: Record<string, string>,
  ): Promise<UploadResult> {
    const key = this.generateFileKey(type, userId, filename);

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      Metadata: {
        ...metadata,
        uploadedBy: userId,
        uploadedAt: new Date().toISOString(),
        originalName: filename,
      },
    });

    await this.s3Client.send(command);

    const url = `${this.publicUrl}/${key}`;

    return { url, key };
  }

  /**
   * Delete a file from R2
   */
  async deleteFile(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });

    await this.s3Client.send(command);
  }

  /**
   * Generate a signed URL for temporary access
   */
  async getSignedUrl(key: string, expiresIn = 3600): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });

    return await getSignedUrl(this.s3Client, command, { expiresIn });
  }

  /** Read a private object through the authenticated backend. */
  async getFileBuffer(key: string): Promise<Buffer> {
    const response = await this.s3Client.send(
      new GetObjectCommand({ Bucket: this.bucketName, Key: key }),
    );
    if (!response.Body) throw new Error('R2 object body is empty');
    return Buffer.from(await response.Body.transformToByteArray());
  }

  /**
   * Delete multiple files
   */
  async deleteFiles(keys: string[]): Promise<void> {
    await Promise.all(keys.map((key) => this.deleteFile(key)));
  }
}
