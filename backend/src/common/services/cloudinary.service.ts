import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

export interface CloudinaryUploadResult {
  publicId: string;
  secureUrl: string;
  resourceType: 'image' | 'video';
  width?: number;
  height?: number;
  duration?: number;
  bytes: number;
}

@Injectable()
export class CloudinaryService {
  constructor(private readonly config: ConfigService) {}

  async uploadPublicMedia(
    file: Express.Multer.File,
    userId: string,
  ): Promise<CloudinaryUploadResult> {
    const cloudName = this.config.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.config.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.config.get<string>('CLOUDINARY_API_SECRET');

    if (!cloudName || !apiKey || !apiSecret) {
      throw new ServiceUnavailableException('Cloudinary media storage is not configured');
    }

    const resourceType = file.mimetype.startsWith('video/') ? 'video' : 'image';
    if (!['image', 'video'].includes(resourceType)) {
      throw new BadRequestException('Only public image and video media can use Cloudinary');
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `scriband/public-media/${userId}`;
    const signature = crypto
      .createHash('sha1')
      .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
      .digest('hex');

    const form = new FormData();
    form.append('file', new Blob([file.buffer as unknown as ArrayBuffer], { type: file.mimetype }), file.originalname);
    form.append('api_key', apiKey);
    form.append('timestamp', String(timestamp));
    form.append('folder', folder);
    form.append('signature', signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
      { method: 'POST', body: form },
    );
    const result = (await response.json()) as Record<string, any>;

    if (!response.ok || !result.secure_url) {
      throw new BadRequestException(result.error?.message || 'Cloudinary upload failed');
    }

    return {
      publicId: result.public_id,
      secureUrl: result.secure_url,
      resourceType,
      width: result.width,
      height: result.height,
      duration: result.duration,
      bytes: result.bytes || file.size,
    };
  }
}
