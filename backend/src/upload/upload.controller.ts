import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  BadRequestException,
  UseGuards,
  Request,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { R2Service } from '../common/services/r2.service';
import { CloudinaryService } from '../common/services/cloudinary.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(
    private r2Service: R2Service,
    private cloudinaryService: CloudinaryService,
  ) {}

  /**
   * Upload single file (authenticated users only)
   */
  @Post('single')
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (allowedTypes.includes(file.mimetype)) cb(null, true);
      else cb(new BadRequestException('Only non-clinical JPEG, PNG, and WebP media are allowed'), false);
    },
  }))
  async uploadSingle(@UploadedFile() file: Express.Multer.File, @Request() req) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const result = await this.r2Service.uploadFile(
      file.buffer,
      file.originalname,
      file.mimetype,
      'document',
      req.user.userId, // Use authenticated user ID
    );

    return {
      success: true,
      url: result.url,
      key: result.key,
    };
  }

  /**
   * Upload non-clinical image/video media to Cloudinary.
   * Medical documents and PDFs must use consultation/files/upload so they
   * remain encrypted and private in Cloudflare R2.
   */
  @Post('media')
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: 25 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const allowed = file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/');
      cb(allowed ? null : new BadRequestException('Only image and video media are allowed'), allowed);
    },
  }))
  async uploadMedia(@UploadedFile() file: Express.Multer.File, @Request() req) {
    if (!file) throw new BadRequestException('No media file uploaded');
    return {
      success: true,
      media: await this.cloudinaryService.uploadPublicMedia(file, req.user.userId),
    };
  }

  /**
   * Upload multiple files (authenticated users only)
   */
  @Post('multiple')
  @UseInterceptors(FilesInterceptor('files', 10, {
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (allowedTypes.includes(file.mimetype)) cb(null, true);
      else cb(new BadRequestException('Only non-clinical JPEG, PNG, and WebP media are allowed'), false);
    },
  }))
  async uploadMultiple(@UploadedFiles() files: Express.Multer.File[], @Request() req) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files uploaded');
    }

    const uploadPromises = files.map((file) =>
      this.r2Service.uploadFile(
        file.buffer,
        file.originalname,
        file.mimetype,
        'document',
        req.user.userId, // Use authenticated user ID
      )
    );

    const results = await Promise.all(uploadPromises);

    return {
      success: true,
      files: results.map((result) => ({
        url: result.url,
        key: result.key,
      })),
    };
  }
}
