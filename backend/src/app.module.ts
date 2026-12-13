import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { EmailModule } from './email/email.module';
import { NotificationModule } from './notifications/notification.module';
import { UploadModule } from './upload/upload.module';
import { ConsultationModule } from './consultation/consultation.module';
import { DoctorsModule } from './doctors/doctors.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AdminModule } from './admin/admin.module';
import { AiClinicalModule } from './ai/ai-clinical.module';
import { AuditModule } from './audit/audit.module';
import { RecordsModule } from './records/records.module';
import { ReviewsModule } from './reviews/reviews.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { PrivacyModule } from './privacy/privacy.module';
import { GlobalModule } from './global/global.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 10,
      },
    ]),
    PrismaModule,
    AuthModule,
    EmailModule,
    NotificationModule,
    UploadModule,
    ConsultationModule,
    DoctorsModule,
    DashboardModule,
    AdminModule,
    AiClinicalModule,
    AuditModule,
    RecordsModule,
    ReviewsModule,
    AppointmentsModule,
    PrivacyModule,
    GlobalModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
