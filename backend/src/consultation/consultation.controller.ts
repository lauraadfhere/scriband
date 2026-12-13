import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
  Query,
  Res,
  StreamableFile,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { ConsultationService } from './consultation.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('consultation')
@UseGuards(JwtAuthGuard)
export class ConsultationController {
  constructor(private readonly consultationService: ConsultationService) {}

  @Post('requests')
  async createRequest(@Body() body: any, @Request() req) {
    return this.consultationService.createConsultationRequest({
      ...body,
      patientId: req.user.userId,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Get('requests/patient')
  async getPatientRequests(@Request() req) {
    return this.consultationService.getConsultationRequestsForPatient(req.user.userId);
  }

  @Get('requests/doctor')
  async getDoctorRequests(@Request() req) {
    if (req.user.role !== 'DOCTOR') {
      throw new BadRequestException('Only doctors can access this endpoint');
    }
    return this.consultationService.getConsultationRequestsForDoctor(req.user.doctorId);
  }

  @Get('requests/:id')
  async getRequest(@Param('id') id: string, @Request() req) {
    return this.consultationService.getRequestById(id, req.user.userId, req.user.role);
  }

  @Get('requests/:id/messages')
  async getMessages(@Param('id') id: string, @Request() req) {
    return this.consultationService.getMessages(id, req.user.userId, req.user.role);
  }

  @Post('requests/:id/messages')
  async postMessage(
    @Param('id') id: string,
    @Body() body: { body?: string; attachmentFileId?: string },
    @Request() req,
  ) {
    const text = (body?.body || '').trim();
    if (!text) throw new BadRequestException('Message body is required');
    if (text.length > 4000) throw new BadRequestException('Message too long');
    return this.consultationService.postMessage(id, req.user.userId, req.user.role, text, body.attachmentFileId);
  }

  @Post('requests/:id/respond')
  async respondToRequest(
    @Param('id') id: string,
    @Body() body: { status: 'ACCEPTED' | 'REJECTED'; response?: string; meetingUrl?: string },
    @Request() req,
  ) {
    if (req.user.role !== 'DOCTOR') {
      throw new BadRequestException('Only doctors can respond');
    }
    return this.consultationService.doctorResponse({
      consultationRequestId: id,
      doctorId: req.user.doctorId,
      status: body.status,
      response: body.response,
      meetingUrl: body.meetingUrl,
    });
  }

  @Patch('requests/:id/documents')
  async submitDocuments(
    @Param('id') id: string,
    @Body() body: { descriptionHtml: string },
    @Request() req,
  ) {
    return this.consultationService.submitDocuments(id, req.user.userId, body.descriptionHtml);
  }

  @Post('requests/:id/quote')
  async quotePrice(
    @Param('id') id: string,
    @Body() body: { quotedPrice: number },
    @Request() req,
  ) {
    if (req.user.role !== 'DOCTOR') {
      throw new BadRequestException('Only doctors can quote prices');
    }
    return this.consultationService.quotePrice(id, req.user.doctorId, body.quotedPrice);
  }

  @Post('requests/:id/pay')
  async processPayment(@Param('id') id: string, @Request() req) {
    return this.consultationService.processPayment(id, req.user.userId);
  }

  @Post('requests/:id/report')
  async submitReport(
    @Param('id') id: string,
    @Body()
    body: {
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
    },
    @Request() req,
  ) {
    if (req.user.role !== 'DOCTOR') {
      throw new BadRequestException('Only doctors can submit reports');
    }
    return this.consultationService.submitReport(id, req.user.doctorId, req.user.userId, body);
  }

  @Get('requests/:id/report')
  async getReport(@Param('id') id: string, @Request() req) {
    return this.consultationService.getReport(id, req.user.userId, req.user.role);
  }

  /** AI case summary for the reviewing doctor */
  @Get('requests/:id/ai-summary')
  async getAiSummary(@Param('id') id: string, @Request() req) {
    if (req.user.role !== 'DOCTOR' && req.user.role !== 'ADMIN') {
      throw new BadRequestException('Only doctors can access AI case summaries');
    }
    return this.consultationService.getAiCaseSummary(id, req.user.userId, req.user.doctorId);
  }

  /** AI-assisted report draft — doctor reviews and approves before submission */
  @Post('requests/:id/ai-report-draft')
  async getAiReportDraft(
    @Param('id') id: string,
    @Body() body: { doctorNotes: string },
    @Request() req,
  ) {
    if (req.user.role !== 'DOCTOR') {
      throw new BadRequestException('Only doctors can request AI report drafts');
    }
    return this.consultationService.getAiReportDraft(id, req.user.doctorId, body.doctorNotes || '');
  }

  @Post('files/upload')
  @UseInterceptors(FilesInterceptor('files', 10, {
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const allowed = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/msword',
        'image/jpeg',
        'image/png',
        'image/webp',
      ];
      cb(null, allowed.includes(file.mimetype));
    },
  }))
  async uploadFiles(
    @UploadedFiles() files: Express.Multer.File[],
    @Body('consultationRequestId') consultationRequestId: string,
    @Request() req,
  ) {
    if (!files?.length) throw new BadRequestException('No files uploaded');

    const results: Array<{
      success: boolean;
      fileId: string;
      trackingId: string;
      fileName: string;
      encrypted: boolean;
      size: number;
    }> = [];
    for (const file of files) {
      results.push(
        await this.consultationService.uploadEncryptedFile(
          consultationRequestId,
          file,
          req.user.userId,
        ),
      );
    }
    return { success: true, filesUploaded: results.length, files: results };
  }

  @Get('files/:fileId/download')
  async downloadFile(
    @Param('fileId') fileId: string,
    @Request() req,
    @Query('inline') inline: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const file = await this.consultationService.downloadEncryptedFile(
      fileId,
      req.user.userId,
      req.user.role,
    );
    const fileType = file.fileType || 'application/octet-stream';
    // Inline preview only for content types a browser can safely render
    const previewable =
      fileType === 'application/pdf' || fileType.startsWith('image/') || fileType === 'text/plain';
    const disposition = inline === '1' && previewable ? 'inline' : 'attachment';
    res.set({
      'Content-Type': fileType,
      'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': `${disposition}; filename="${encodeURIComponent(file.fileName)}"; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
    });
    return new StreamableFile(file.buffer);
  }
}
