import { Injectable, NotFoundException, BadRequestException, ForbiddenException, ServiceUnavailableException } from '@nestjs/common';
import { Doctor, User, UserProfile } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService, NotificationType } from '../notifications/notification.service';
import { AiClinicalService } from '../ai/ai-clinical.service';
import { AuditService, AuditAction } from '../audit/audit.service';
import { R2Service } from '../common/services/r2.service';
import * as crypto from 'crypto';
import * as fs from 'fs/promises';
import * as path from 'path';

type DoctorWithUser = Doctor & { user: User & { profile: UserProfile | null } };

interface CreateConsultationRequestDto {
  patientId: string;
  doctorId?: string;
  requestType?: 'DOCTOR_SELECT' | 'MANUAL_REVIEW';
  specialization: string;
  consultationType: 'VIDEO' | 'VOICE' | 'CHAT' | 'IN_PERSON';
  preferredDate?: string;
  preferredLanguage?: string;
  preferredTimes?: string;
  reason: string;
  descriptionHtml?: string;
  consentAccepted: boolean;
  privacyPolicyAccepted: boolean;
  fileSharingConsent: boolean;
  ipAddress?: string;
  userAgent?: string;
}

interface DoctorResponseDto {
  consultationRequestId: string;
  doctorId: string;
  status: 'ACCEPTED' | 'REJECTED';
  response?: string;
  meetingUrl?: string;
}

// Structured clinical report DTO — all fields are required from the doctor portal
export interface StructuredReportDto {
  diagnosisReport: string;
  reportFindings: string;
  reportRecommendations: string;
  reportPrescriptions?: Array<{
    medication: string;
    dose: string;
    duration: string;
    instructions: string;
  }>;
  reportFollowUp?: string;
  meetingUrl?: string;
}

@Injectable()
export class ConsultationService {
  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
    private aiClinicalService: AiClinicalService,
    private auditService: AuditService,
    private r2Service: R2Service,
  ) {}

  async createConsultationRequest(dto: CreateConsultationRequestDto) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId: dto.patientId },
      include: { user: { include: { profile: true } } },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const requestType = dto.requestType || (dto.doctorId ? 'DOCTOR_SELECT' : 'MANUAL_REVIEW');

    if (requestType === 'DOCTOR_SELECT' && !dto.doctorId) {
      throw new BadRequestException('Please select a doctor or choose manual review');
    }

    let doctor: DoctorWithUser | null = null;
    if (dto.doctorId) {
      doctor = await this.prisma.doctor.findUnique({
        where: { id: dto.doctorId },
        include: { user: { include: { profile: true } } },
      });

      if (!doctor) {
        throw new NotFoundException('Doctor not found');
      }

      if (!doctor.availableForOnline && dto.consultationType !== 'IN_PERSON') {
        throw new BadRequestException('Doctor is not available for online consultations');
      }
    }

    if (!dto.consentAccepted || !dto.privacyPolicyAccepted || !dto.fileSharingConsent) {
      throw new BadRequestException('All consents must be accepted');
    }

    const secureAccessToken = crypto.randomBytes(32).toString('hex');

    const consultationRequest = await this.prisma.consultationRequest.create({
      data: {
        patientId: patient.id,
        doctorId: dto.doctorId || null,
        requestType,
        specialization: dto.specialization,
        consultationType: dto.consultationType,
        preferredDate: dto.preferredDate ? new Date(dto.preferredDate) : null,
        preferredLanguage: dto.preferredLanguage || null,
        preferredTimes: dto.preferredTimes || null,
        reason: dto.reason,
        descriptionHtml: dto.descriptionHtml || null,
        consentAccepted: dto.consentAccepted,
        consentAcceptedAt: new Date(),
        privacyPolicyAccepted: dto.privacyPolicyAccepted,
        fileSharingConsent: dto.fileSharingConsent,
        status: 'PENDING',
        secureAccessToken,
      },
    });

    await this.logConsents(dto, consultationRequest.id);

    // Run AI clinical intake pre-screen asynchronously — never blocks case creation
    this.aiClinicalService
      .preScreenCase({
        reason: dto.reason,
        descriptionHtml: dto.descriptionHtml,
        specialization: dto.specialization,
      })
      .then(async (preScreen) => {
        await this.prisma.consultationRequest.update({
          where: { id: consultationRequest.id },
          data: { aiPreScreen: preScreen as any },
        });
      })
      .catch(() => {/* pre-screen failure is non-fatal */});

    await this.auditService.log({
      actorId: dto.patientId,
      actorRole: 'PATIENT',
      action: AuditAction.CASE_CREATED,
      resourceType: 'consultation_request',
      resourceId: consultationRequest.id,
      consultationRequestId: consultationRequest.id,
      metadata: { specialization: dto.specialization, requestType },
      ipAddress: dto.ipAddress,
    });

    const patientName = `${patient.user.profile?.firstName || ''} ${patient.user.profile?.lastName || ''}`.trim();

    if (doctor) {
      await this.notificationService.createNotification({
        userId: doctor.userId,
        type: NotificationType.CONSULTATION_REQUEST,
        title: 'New Consultation Request',
        message: `New request from ${patientName} for ${dto.specialization}`,
        metadata: { consultationRequestId: consultationRequest.id, specialization: dto.specialization },
      });
    } else {
      const specialists = await this.prisma.doctor.findMany({
        where: {
          isPublic: true,
          isVerified: true,
          specialization: { has: dto.specialization },
        },
        select: { userId: true },
        take: 20,
      });

      if (specialists.length > 0) {
        await this.notificationService.createMany(
          specialists.map((d) => ({
            userId: d.userId,
            type: NotificationType.MANUAL_REVIEW_REQUEST,
            title: 'Manual Review Request',
            message: `${patientName} submitted a manual review request for ${dto.specialization}`,
            metadata: { consultationRequestId: consultationRequest.id },
          })),
        );
      }
    }

    return {
      success: true,
      consultationRequestId: consultationRequest.id,
      message: requestType === 'MANUAL_REVIEW'
        ? 'Manual review request submitted. A specialist will be assigned once accepted.'
        : 'Request submitted. You will be notified when the doctor responds.',
    };
  }

  async doctorResponse(dto: DoctorResponseDto) {
    const request = await this.prisma.consultationRequest.findFirst({
      where: {
        id: dto.consultationRequestId,
        OR: [{ doctorId: dto.doctorId }, { doctorId: { equals: null } }],
      },
      include: {
        patient: { include: { user: true } },
        doctor: { include: { user: true } },
      },
    });

    if (!request) {
      throw new NotFoundException('Consultation request not found');
    }

    if (request.status !== 'PENDING') {
      throw new BadRequestException('Consultation request has already been responded to');
    }

    if (dto.status === 'REJECTED') {
      await this.prisma.consultationRequest.update({
        where: { id: dto.consultationRequestId },
        data: {
          status: 'REJECTED',
          doctorResponse: dto.response || null,
          doctorRespondedAt: new Date(),
        },
      });

      await this.notificationService.createNotification({
        userId: request.patient.userId,
        type: NotificationType.CONSULTATION_REJECTED,
        title: 'Request Declined',
        message: dto.response || 'Your consultation request was declined.',
        metadata: { consultationRequestId: dto.consultationRequestId },
      });

      return { success: true, message: 'Consultation request rejected' };
    }

    await this.prisma.consultationRequest.update({
      where: { id: dto.consultationRequestId },
      data: {
        status: 'ACCEPTED',
        doctorId: request.doctorId || dto.doctorId,
        doctorResponse:
          dto.response ||
          'Request accepted. Please upload your medical records for remote diagnostics.',
        doctorRespondedAt: new Date(),
        ...(dto.meetingUrl ? { meetingUrl: dto.meetingUrl.trim() } : {}),
      },
    });

    await this.notificationService.createNotification({
      userId: request.patient.userId,
      type: NotificationType.CONSULTATION_ACCEPTED,
      title: 'Request Accepted — Upload Your Records',
      message: dto.meetingUrl
        ? 'Your request was accepted. A secure meeting link is available. Upload encrypted medical media for review.'
        : 'Your request was accepted. Upload encrypted medical media and a detailed description for review.',
      metadata: {
        consultationRequestId: dto.consultationRequestId,
        nextStep: 'upload_documents',
        meetingUrl: dto.meetingUrl || null,
      },
    });

    return {
      success: true,
      message: 'Request accepted. Patient notified to upload documents.',
      meetingUrl: dto.meetingUrl || null,
    };
  }

  async submitDocuments(
    consultationRequestId: string,
    patientUserId: string,
    descriptionHtml: string,
  ) {
    const request = await this.findPatientRequest(consultationRequestId, patientUserId);

    if (!['ACCEPTED', 'IN_REVIEW'].includes(request.status)) {
      throw new BadRequestException('Documents can only be submitted after doctor acceptance');
    }

    await this.prisma.consultationRequest.update({
      where: { id: consultationRequestId },
      data: {
        descriptionHtml,
        status: 'IN_REVIEW',
      },
    });

    if (request.doctorId) {
      const doctor = await this.prisma.doctor.findUnique({ where: { id: request.doctorId } });
      if (doctor) {
        await this.notificationService.createNotification({
          userId: doctor.userId,
          type: NotificationType.DOCUMENTS_SUBMITTED,
          title: 'Patient Documents Ready',
          message: 'Patient has uploaded encrypted records. Review and send a price quote.',
          metadata: { consultationRequestId },
        });
      }
    }

    return { success: true, message: 'Documents submitted for doctor review' };
  }

  async quotePrice(consultationRequestId: string, doctorId: string, quotedPrice: number) {
    const request = await this.prisma.consultationRequest.findFirst({
      where: { id: consultationRequestId, doctorId },
      include: { patient: { include: { user: true } } },
    });

    if (!request) throw new NotFoundException('Request not found');
    if (request.status !== 'IN_REVIEW') {
      throw new BadRequestException('Can only quote price when case is in review');
    }
    if (quotedPrice <= 0) throw new BadRequestException('Invalid price');

    await this.prisma.consultationRequest.update({
      where: { id: consultationRequestId },
      data: {
        quotedPrice,
        priceQuotedAt: new Date(),
        status: 'AWAITING_PAYMENT',
        paymentStatus: 'PENDING',
      },
    });

    await this.notificationService.createNotification({
      userId: request.patient.userId,
      type: NotificationType.PRICE_QUOTED,
      title: 'Price Approval Required',
      message: `Your doctor quoted $${quotedPrice.toFixed(2)} for the diagnostic report. Pay to receive results.`,
      metadata: { consultationRequestId, quotedPrice },
    });

    return { success: true, quotedPrice };
  }

  async processPayment(consultationRequestId: string, patientUserId: string) {
    const request = await this.findPatientRequest(consultationRequestId, patientUserId);

    if (request.status !== 'AWAITING_PAYMENT') {
      throw new BadRequestException('Payment not required at this stage');
    }
    if (!request.quotedPrice) {
      throw new BadRequestException('No price quote available');
    }

    await this.prisma.consultationRequest.update({
      where: { id: consultationRequestId },
      data: {
        paymentStatus: 'PAID',
        paidAt: new Date(),
        status: 'PAID',
      },
    });

    if (request.doctorId) {
      const doctor = await this.prisma.doctor.findUnique({ where: { id: request.doctorId } });
      if (doctor) {
        await this.notificationService.createNotification({
          userId: doctor.userId,
          type: NotificationType.PAYMENT_RECEIVED,
          title: 'Payment Received',
          message: 'Patient has paid. You may now deliver the diagnostic report.',
          metadata: { consultationRequestId },
        });
      }
    }

    return { success: true, message: 'Payment processed. Awaiting doctor report.' };
  }

  async submitReport(
    consultationRequestId: string,
    doctorId: string,
    doctorUserId: string,
    report: StructuredReportDto,
  ) {
    const request = await this.prisma.consultationRequest.findFirst({
      where: { id: consultationRequestId, doctorId },
      include: { patient: { include: { user: true } } },
    });

    if (!request) throw new NotFoundException('Request not found');
    if (request.paymentStatus !== 'PAID') {
      throw new ForbiddenException('Report can only be submitted after patient payment');
    }

    const reportToken = crypto.randomBytes(32).toString('hex');

    await this.prisma.consultationRequest.update({
      where: { id: consultationRequestId },
      data: {
        diagnosisReport: report.diagnosisReport,
        reportFindings: report.reportFindings,
        reportRecommendations: report.reportRecommendations,
        reportPrescriptions: report.reportPrescriptions
          ? (report.reportPrescriptions as any)
          : undefined,
        reportFollowUp: report.reportFollowUp ?? null,
        reportIssuedAt: new Date(),
        reportPdfUrl: `secure-report://${consultationRequestId}`,
        secureAccessToken: reportToken,
        status: 'REPORT_READY',
        ...(report.meetingUrl ? { meetingUrl: report.meetingUrl.trim() } : {}),
      },
    });

    await this.auditService.log({
      actorId: doctorUserId,
      actorRole: 'DOCTOR',
      action: AuditAction.REPORT_SUBMITTED,
      resourceType: 'consultation_request',
      resourceId: consultationRequestId,
      consultationRequestId,
    });

    await this.notificationService.createNotification({
      userId: request.patient.userId,
      type: NotificationType.REPORT_READY,
      title: 'Your Diagnostic Report Is Ready',
      message: report.meetingUrl
        ? 'Your diagnostic report and secure meeting link are available in consultations.'
        : 'Your complete diagnostic report is available. View it in your consultations.',
      metadata: { consultationRequestId, meetingUrl: report.meetingUrl || null },
    });

    return { success: true, message: 'Report submitted to patient' };
  }

  async getReport(consultationRequestId: string, userId: string, role: string) {
    const request = await this.prisma.consultationRequest.findUnique({
      where: { id: consultationRequestId },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
        files: true,
      },
    });

    if (!request) throw new NotFoundException('Request not found');

    const isPatient = request.patient.userId === userId;
    const isDoctor = request.doctor?.userId === userId;

    if (!isPatient && !isDoctor && role !== 'ADMIN') {
      throw new ForbiddenException('Access denied');
    }

    if (isPatient && request.paymentStatus !== 'PAID' && request.status !== 'REPORT_READY' && request.status !== 'COMPLETED') {
      throw new ForbiddenException('Payment required before accessing the report');
    }

    if (isPatient && !request.diagnosisReport && request.status !== 'REPORT_READY') {
      throw new BadRequestException('Report not yet available');
    }

    const hasReportAccess = isDoctor || request.paymentStatus === 'PAID';

    return {
      id: request.id,
      status: request.status,
      paymentStatus: request.paymentStatus,
      quotedPrice: request.quotedPrice,
      reason: request.reason,
      descriptionHtml: hasReportAccess ? request.descriptionHtml : null,
      diagnosisReport: hasReportAccess ? request.diagnosisReport : null,
      reportFindings: hasReportAccess ? request.reportFindings : null,
      reportRecommendations: hasReportAccess ? request.reportRecommendations : null,
      reportPrescriptions: hasReportAccess ? request.reportPrescriptions : null,
      reportFollowUp: hasReportAccess ? request.reportFollowUp : null,
      reportIssuedAt: hasReportAccess ? request.reportIssuedAt : null,
      meetingUrl: request.meetingUrl || null,
      doctorResponse: request.doctorResponse || null,
      doctor: request.doctor ? {
        name: `${request.doctor.user.profile?.firstName || ''} ${request.doctor.user.profile?.lastName || ''}`.trim(),
        specialization: request.doctor.specialization,
      } : null,
      filesCount: request.files.length,
      createdAt: request.createdAt,
    };
  }

  /**
   * Generates an AI case summary for the doctor before they review the case.
   * Returns a cached value if AI pre-screen already ran; otherwise generates fresh.
   */
  async getAiCaseSummary(consultationRequestId: string, doctorUserId: string, doctorId: string) {
    const request = await this.prisma.consultationRequest.findFirst({
      where: {
        id: consultationRequestId,
        OR: [{ doctorId }, { doctorId: null }],
      },
      include: { files: { select: { id: true } } },
    });

    if (!request) throw new NotFoundException('Request not found');

    const summary = await this.aiClinicalService.generateDoctorCaseSummary({
      preScreen: request.aiPreScreen as any,
      reason: request.reason,
      descriptionHtml: request.descriptionHtml ?? undefined,
      fileCount: request.files.length,
      specialization: request.specialization,
    });

    return summary;
  }

  /**
   * Returns an AI-assisted draft report for the doctor to review and edit.
   * The doctor's own notes drive the draft — AI does not independently diagnose.
   */
  async getAiReportDraft(
    consultationRequestId: string,
    doctorId: string,
    doctorNotes: string,
  ) {
    const request = await this.prisma.consultationRequest.findFirst({
      where: { id: consultationRequestId, doctorId },
    });

    if (!request) throw new NotFoundException('Request not found');

    return this.aiClinicalService.draftReportAssistance({
      caseSummary: `${request.reason}. ${request.descriptionHtml ? this.stripHtml(request.descriptionHtml) : ''}`.trim(),
      doctorNotes,
      specialization: request.specialization,
    });
  }

  private stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 1500);
  }

  private getMasterKey() {
    const secret = process.env.FILE_ENCRYPTION_SECRET;
    if (!secret || secret.length < 32) {
      throw new ServiceUnavailableException(
        'FILE_ENCRYPTION_SECRET must be configured with at least 32 characters',
      );
    }
    return crypto.createHash('sha256').update(secret).digest();
  }

  private wrapFileKey(fileKey: Buffer) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.getMasterKey(), iv);
    const enc = Buffer.concat([cipher.update(fileKey), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([iv, tag, enc]).toString('base64');
  }

  private unwrapFileKey(wrapped: string) {
    const buf = Buffer.from(wrapped, 'base64');
    const iv = buf.subarray(0, 12);
    const tag = buf.subarray(12, 28);
    const data = buf.subarray(28);
    const decipher = crypto.createDecipheriv('aes-256-gcm', this.getMasterKey(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]);
  }


  async uploadEncryptedFile(
    consultationRequestId: string,
    file: Express.Multer.File,
    uploadedBy: string,
  ) {
    const request = await this.prisma.consultationRequest.findUnique({
      where: { id: consultationRequestId },
      include: { patient: true, doctor: true },
    });

    if (!request) throw new NotFoundException('Consultation request not found');

    const patient = await this.prisma.patient.findUnique({ where: { userId: uploadedBy } });
    const isPatientOwner = patient?.id === request.patientId;
    const isAssignedDoctor = request.doctor?.userId === uploadedBy;

    if (!isPatientOwner && !isAssignedDoctor) {
      throw new ForbiddenException('Only the patient or assigned doctor can upload files for this request');
    }

    if (isPatientOwner && !['ACCEPTED', 'IN_REVIEW'].includes(request.status)) {
      throw new BadRequestException('Files can only be uploaded after doctor acceptance');
    }

    const encryptionKey = crypto.randomBytes(32);
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey, iv);
    const encrypted = Buffer.concat([cipher.update(file.buffer), cipher.final()]);
    const authenticationTag = cipher.getAuthTag();

    const storageId = crypto.randomBytes(16).toString('hex');
    const stored = await this.r2Service.uploadFile(
      encrypted,
      `${storageId}.bin`,
      'application/octet-stream',
      'medical-record',
      uploadedBy,
      { consultationRequestId, encrypted: 'true' },
    );

    const encryptedUrl = `r2://${stored.key}`;
    const encryptionKeyHash = this.wrapFileKey(encryptionKey);

    let trackingId = '';
    for (let attempt = 0; attempt < 5; attempt++) {
      trackingId = `DOC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const exists = await this.prisma.consultationFile.findUnique({ where: { trackingId } });
      if (!exists) break;
    }

    const consultationFile = await this.prisma.consultationFile.create({
      data: {
        consultationRequestId,
        trackingId,
        fileName: file.originalname,
        fileType: file.mimetype,
        fileSize: file.size,
        encryptedUrl,
        encryptionKeyHash,
        encryptionIv: `${iv.toString('hex')}:${authenticationTag.toString('hex')}`,
        uploadedBy,
        isMedicalRecord: this.isMedicalRecord(file.mimetype),
      },
    });

    await this.auditService.log({
      actorId: uploadedBy,
      actorRole: isPatientOwner ? 'PATIENT' : 'DOCTOR',
      action: AuditAction.DOCUMENTS_UPLOADED,
      resourceType: 'file',
      resourceId: consultationFile.id,
      consultationRequestId,
      metadata: { fileName: file.originalname, fileType: file.mimetype, fileSize: file.size, trackingId },
    });

    return {
      success: true,
      fileId: consultationFile.id,
      trackingId,
      fileName: file.originalname,
      encrypted: true,
      size: encrypted.length,
    };
  }

  async downloadEncryptedFile(fileId: string, userId: string, role: string) {
    const file = await this.prisma.consultationFile.findUnique({
      where: { id: fileId },
      include: {
        consultationRequest: {
          include: {
            patient: true,
            doctor: true,
          },
        },
      },
    });

    if (!file) throw new NotFoundException('File not found');

    const request = file.consultationRequest;
    const isPatient = request.patient.userId === userId;
    const isDoctor = request.doctor?.userId === userId;
    if (!isPatient && !isDoctor && role !== 'ADMIN') {
      throw new ForbiddenException('Access denied to this medical file');
    }

    if (!file.encryptionIv) {
      throw new BadRequestException('File encryption metadata is incomplete');
    }

    let encrypted: Buffer;
    try {
      if (file.encryptedUrl.startsWith('r2://')) {
        encrypted = await this.r2Service.getFileBuffer(file.encryptedUrl.replace('r2://', ''));
      } else if (file.encryptedUrl.startsWith('local://')) {
        // Backward-compatible access for files uploaded before R2 migration.
        const relative = file.encryptedUrl.replace('local://', '');
        const diskPath = path.join(process.cwd(), 'uploads', 'consultations', ...relative.split('/'));
        encrypted = await fs.readFile(diskPath);
      } else {
        throw new Error('Unsupported storage location');
      }
    } catch {
      throw new NotFoundException('Encrypted file content missing from private storage');
    }

    try {
      const fileKey = this.unwrapFileKey(file.encryptionKeyHash);
      const [ivHex, tagHex] = file.encryptionIv.split(':');
      let decrypted: Buffer;

      if (tagHex) {
        const decipher = crypto.createDecipheriv('aes-256-gcm', fileKey, Buffer.from(ivHex, 'hex'));
        decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
        decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
      } else {
        // Backward-compatible decryption for legacy AES-CBC files.
        const decipher = crypto.createDecipheriv('aes-256-cbc', fileKey, Buffer.from(ivHex, 'hex'));
        decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
      }

      await this.auditService.log({
        actorId: userId,
        actorRole: role,
        action: AuditAction.FILE_DOWNLOADED,
        resourceType: 'file',
        resourceId: file.id,
        consultationRequestId: request.id,
        metadata: { fileName: file.fileName },
      });

      return { buffer: decrypted, fileName: file.fileName, fileType: file.fileType };
    } catch {
      throw new BadRequestException('Unable to decrypt medical file');
    }
  }

  async getConsultationRequestsForPatient(patientId: string) {
    const requests = await this.prisma.consultationRequest.findMany({
      where: { patient: { userId: patientId } },
      include: {
        doctor: { include: { user: { include: { profile: true } } } },
        files: { select: { id: true, trackingId: true, fileName: true, fileType: true, createdAt: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return requests.map((req) => this.formatRequest(req));
  }

  async getConsultationRequestsForDoctor(doctorId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { id: doctorId } });
    if (!doctor) return [];

    const requests = await this.prisma.consultationRequest.findMany({
      where: {
        OR: [
          { doctorId },
          {
            doctorId: { equals: null },
            requestType: 'MANUAL_REVIEW',
            specialization: { in: doctor.specialization },
            status: 'PENDING',
          },
        ],
      },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        files: { select: { id: true, trackingId: true, fileName: true, fileType: true, createdAt: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return requests.map((req) => ({
      ...this.formatRequest(req),
      patient: {
        id: req.patient.id,
        name: `${req.patient.user.profile?.firstName || ''} ${req.patient.user.profile?.lastName || ''}`.trim(),
      },
    }));
  }

  async getRequestById(id: string, userId: string, role: string) {
    const request = await this.prisma.consultationRequest.findUnique({
      where: { id },
      include: {
        patient: { include: { user: { include: { profile: true } } } },
        doctor: { include: { user: { include: { profile: true } } } },
        files: { select: { id: true, trackingId: true, fileName: true, fileType: true, fileSize: true, uploadedBy: true, createdAt: true } },
      },
    });

    if (!request) throw new NotFoundException('Request not found');

    const isPatient = request.patient.userId === userId;
    const isDoctor = request.doctor?.userId === userId;

    if (!isPatient && !isDoctor && role !== 'ADMIN') {
      throw new ForbiddenException('Access denied');
    }

    return this.formatRequest(request);
  }

  private async assertParticipant(consultationRequestId: string, userId: string, role: string) {
    const request = await this.prisma.consultationRequest.findUnique({
      where: { id: consultationRequestId },
      include: { patient: true, doctor: true },
    });
    if (!request) throw new NotFoundException('Request not found');
    const isPatient = request.patient.userId === userId;
    const isDoctor = request.doctor?.userId === userId;
    if (!isPatient && !isDoctor && role !== 'ADMIN') {
      throw new ForbiddenException('Access denied');
    }
    return { request, isPatient, isDoctor };
  }

  async getMessages(consultationRequestId: string, userId: string, role: string) {
    await this.assertParticipant(consultationRequestId, userId, role);

    const messages = await this.prisma.consultationMessage.findMany({
      where: { consultationRequestId },
      include: {
        sender: { include: { profile: true } },
        attachment: { select: { id: true, trackingId: true, fileName: true, fileType: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Mark the other party's messages as read
    await this.prisma.consultationMessage.updateMany({
      where: { consultationRequestId, senderId: { not: userId }, readAt: null },
      data: { readAt: new Date() },
    });

    return {
      messages: messages.map((message) => ({
        id: message.id,
        body: message.body,
        mine: message.senderId === userId,
        senderName: `${message.sender.profile?.firstName || ''} ${message.sender.profile?.lastName || ''}`.trim() || message.sender.email,
        senderRole: message.sender.role,
        sentAt: message.createdAt,
        readAt: message.readAt,
        attachment: message.attachment || null,
      })),
    };
  }

  async postMessage(consultationRequestId: string, userId: string, role: string, body: string, attachmentFileId?: string) {
    const { request, isPatient } = await this.assertParticipant(consultationRequestId, userId, role);

    if (attachmentFileId) {
      const attachment = await this.prisma.consultationFile.findFirst({
        where: { id: attachmentFileId, consultationRequestId },
      });
      if (!attachment) throw new BadRequestException('Attachment does not belong to this case');
    }

    const message = await this.prisma.consultationMessage.create({
      data: { consultationRequestId, senderId: userId, body, attachmentFileId: attachmentFileId || null },
    });

    const otherUserId = isPatient ? request.doctor?.userId : request.patient.userId;
    if (otherUserId) {
      await this.notificationService.createNotification({
        userId: otherUserId,
        type: 'CASE_MESSAGE',
        title: 'New case message',
        message: 'You have a new message on a consultation case.',
        metadata: { consultationRequestId },
      });
    }

    await this.auditService.log({
      actorId: userId,
      actorRole: role,
      action: 'CASE_MESSAGE_SENT',
      resourceType: 'consultation_request',
      resourceId: consultationRequestId,
      consultationRequestId,
    });

    return { id: message.id, sentAt: message.createdAt };
  }

  private formatRequest(req: any) {
    return {
      id: req.id,
      requestType: req.requestType,
      specialization: req.specialization,
      consultationType: req.consultationType,
      preferredDate: req.preferredDate,
      preferredLanguage: req.preferredLanguage,
      preferredTimes: req.preferredTimes,
      reason: req.reason,
      descriptionHtml: req.descriptionHtml,
      diagnosisReport: req.diagnosisReport,
      reportFindings: req.reportFindings,
      reportRecommendations: req.reportRecommendations,
      reportPrescriptions: req.reportPrescriptions,
      reportFollowUp: req.reportFollowUp,
      reportIssuedAt: req.reportIssuedAt,
      reportPdfUrl: req.reportPdfUrl,
      status: req.status,
      paymentStatus: req.paymentStatus,
      quotedPrice: req.quotedPrice,
      priceQuotedAt: req.priceQuotedAt,
      paidAt: req.paidAt,
      doctorResponse: req.doctorResponse,
      doctorRespondedAt: req.doctorRespondedAt,
      meetingUrl: req.meetingUrl || null,
      hasReport: !!req.diagnosisReport,
      reportReady: req.status === 'REPORT_READY' || req.status === 'COMPLETED',
      createdAt: req.createdAt,
      updatedAt: req.updatedAt,
      doctor: req.doctor
        ? {
            id: req.doctor.id,
            name: `${req.doctor.user?.profile?.firstName || ''} ${req.doctor.user?.profile?.lastName || ''}`.trim(),
            specialization: req.doctor.specialization,
            rating: req.doctor.rating,
          }
        : null,
      files: req.files || [],
    };
  }

  private async findPatientRequest(consultationRequestId: string, patientUserId: string) {
    const request = await this.prisma.consultationRequest.findFirst({
      where: { id: consultationRequestId, patient: { userId: patientUserId } },
      include: { patient: true, doctor: true },
    });

    if (!request) throw new NotFoundException('Request not found');
    return request;
  }

  private async logConsents(dto: CreateConsultationRequestDto, requestId: string) {
    const consents = [
      { type: 'GENERAL_CONSENT', text: 'I consent to the collection and use of my health information.' },
      { type: 'PRIVACY_POLICY', text: 'I agree to the privacy policy and terms of service.' },
      { type: 'FILE_SHARING', text: 'I consent to securely share encrypted medical files.' },
    ];

    await this.prisma.consentLog.createMany({
      data: consents.map((c) => ({
        userId: dto.patientId,
        consultationRequestId: requestId,
        consentType: c.type,
        consentText: c.text,
        ipAddress: dto.ipAddress || null,
        userAgent: dto.userAgent || null,
      })),
    });
  }

  private isMedicalRecord(mimeType: string): boolean {
    return [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png',
      'application/dicom',
    ].includes(mimeType);
  }
}
