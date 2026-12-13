import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { R2Service } from '../common/services/r2.service';
import { CloudinaryService } from '../common/services/cloudinary.service';

@Module({
  controllers: [UploadController],
  providers: [R2Service, CloudinaryService],
  exports: [R2Service, CloudinaryService],
})
export class UploadModule {}
