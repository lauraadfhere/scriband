import { Module } from '@nestjs/common';
import { PrivacyController } from './privacy.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [PrivacyController],
})
export class PrivacyModule {}
