import {
  Controller,
  Get,
  Post,
  Request,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

/**
 * Privacy self-service endpoints: access log transparency, data export, and
 * account deletion requests. Every read is scoped to the authenticated user.
 */
@Controller('privacy')
@UseGuards(JwtAuthGuard)
export class PrivacyController {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  @Get('access-log')
  async getAccessLog(@Request() req) {
    const patientId = req.user.patientId;
    const logs = await this.prisma.auditLog.findMany({
      where: {
        OR: [
          { actorId: req.user.userId },
          ...(patientId
            ? [{ consultationRequest: { patientId } }]
            : []),
        ],
      },
      include: {
        actor: { include: { profile: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return {
      entries: logs.map((log) => ({
        id: log.id,
        action: log.action,
        resourceType: log.resourceType,
        actor: `${log.actor.profile?.firstName || ''} ${log.actor.profile?.lastName || ''}`.trim() || log.actor.email,
        actorRole: log.actorRole,
        at: log.createdAt,
      })),
    };
  }

  @Get('export')
  async exportData(@Request() req, @Res() res: Response) {
    const user = await this.prisma.user.findUnique({
      where: { id: req.user.userId },
      include: {
        profile: true,
        patient: {
          include: {
            appointments: true,
            medicalRecords: true,
            prescriptions: true,
            labResults: true,
            consultationRequests: {
              include: { files: { select: { id: true, fileName: true, fileType: true, createdAt: true } } },
            },
          },
        },
        doctor: true,
        consentLogs: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await this.auditService.log({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: 'DATA_EXPORTED',
      resourceType: 'user',
      resourceId: req.user.userId,
      ipAddress: req.ip,
    });

    const { passwordHash, verificationToken, resetPasswordToken, resetPasswordExpires, ...safeUser } = user as any;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="scriband-data-export.json"');
    return res.send(JSON.stringify({ exportedAt: new Date().toISOString(), user: safeUser }, null, 2));
  }

  @Post('deletion-request')
  async requestDeletion(@Request() req) {
    await this.auditService.log({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: 'DELETION_REQUESTED',
      resourceType: 'user',
      resourceId: req.user.userId,
      ipAddress: req.ip,
    });

    await this.prisma.notification.createMany({
      data: (
        await this.prisma.user.findMany({ where: { role: 'ADMIN', isActive: true } })
      ).map((admin) => ({
        userId: admin.id,
        type: 'DELETION_REQUESTED',
        title: 'Data deletion request',
        message: `User ${req.user.email} requested account and data deletion.`,
        metadata: { userId: req.user.userId },
      })),
    });

    return { status: 'requested', message: 'Your deletion request was recorded. Our team will process it within 30 days.' };
  }
}
