import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from '../notifications/notification.service';
import { AuditService } from '../audit/audit.service';

/**
 * Appointments are a view over consultation requests: a request becomes an
 * appointment once it carries a preferredDate and has been accepted by a
 * doctor. This keeps a single source of truth for scheduling without a
 * separate booking table.
 */
@Injectable()
export class AppointmentsService {
  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
    private auditService: AuditService,
  ) {}

  private formatAppointment(req: any) {
    const doctorProfile = req.doctor?.user?.profile;
    const patientProfile = req.patient?.user?.profile;
    return {
      id: req.id,
      startsAt: req.preferredDate,
      duration: 30,
      mode: req.consultationType,
      status: req.status,
      specialization: req.specialization,
      reason: req.reason,
      meetingUrl: req.meetingUrl || null,
      createdAt: req.createdAt,
      doctor: req.doctor
        ? {
            id: req.doctor.id,
            name: `${doctorProfile?.firstName || ''} ${doctorProfile?.lastName || ''}`.trim(),
            specialization: req.doctor.specialization,
          }
        : null,
      patient: req.patient
        ? {
            id: req.patient.id,
            name: `${patientProfile?.firstName || ''} ${patientProfile?.lastName || ''}`.trim(),
          }
        : null,
    };
  }

  async listForUser(user: { userId: string; role: string; patientId?: string; doctorId?: string }, when?: 'upcoming' | 'past') {
    const now = new Date();
    const where: any =
      user.role === 'DOCTOR'
        ? { doctorId: user.doctorId }
        : user.role === 'PATIENT'
          ? { patientId: user.patientId }
          : {};

    const requests = await this.prisma.consultationRequest.findMany({
      where: {
        ...where,
        preferredDate: { not: null },
        status: { notIn: ['REJECTED', 'CANCELLED'] },
      },
      include: {
        doctor: { include: { user: { include: { profile: true } } } },
        patient: { include: { user: { include: { profile: true } } } },
      },
      orderBy: { preferredDate: 'asc' },
    });

    const appointments = requests.map((req) => this.formatAppointment(req));
    const upcoming = appointments.filter(
      (a) => a.startsAt && new Date(a.startsAt) >= now && !['COMPLETED', 'REPORT_READY'].includes(a.status),
    );
    const past = appointments.filter(
      (a) => !a.startsAt || new Date(a.startsAt) < now || ['COMPLETED', 'REPORT_READY'].includes(a.status),
    );

    if (when === 'upcoming') return { appointments: upcoming };
    if (when === 'past') return { appointments: past };
    return { upcoming, past };
  }

  private async findOwnedRequest(id: string, user: { userId: string; role: string; patientId?: string; doctorId?: string }) {
    const request = await this.prisma.consultationRequest.findUnique({
      where: { id },
      include: { patient: true, doctor: true },
    });
    if (!request) throw new NotFoundException('Appointment not found');

    const isPatient = request.patient?.userId === user.userId;
    const isDoctor = request.doctor?.userId === user.userId;
    if (!isPatient && !isDoctor && user.role !== 'ADMIN') {
      throw new ForbiddenException('You cannot modify this appointment');
    }
    return request;
  }

  async cancel(id: string, user: any, reason?: string) {
    const request = await this.findOwnedRequest(id, user);
    if (['COMPLETED', 'REPORT_READY'].includes(request.status)) {
      throw new BadRequestException('Completed appointments cannot be cancelled');
    }

    await this.prisma.consultationRequest.update({
      where: { id },
      data: { status: 'CANCELLED', doctorResponse: reason || request.doctorResponse },
    });

    const otherUserId = request.patient.userId === user.userId ? request.doctor?.userId : request.patient.userId;
    if (otherUserId) {
      await this.notificationService.createNotification({
        userId: otherUserId,
        type: 'APPOINTMENT_CANCELLED',
        title: 'Appointment cancelled',
        message: 'An appointment was cancelled.',
        metadata: { consultationRequestId: id },
      });
    }

    await this.auditService.log({
      actorId: user.userId,
      actorRole: user.role,
      action: 'APPOINTMENT_CANCELLED',
      resourceType: 'consultation_request',
      resourceId: id,
      consultationRequestId: id,
    });

    return { id, status: 'CANCELLED' };
  }

  async reschedule(id: string, user: any, preferredDate: string) {
    const request = await this.findOwnedRequest(id, user);
    if (['COMPLETED', 'REPORT_READY', 'CANCELLED', 'REJECTED'].includes(request.status)) {
      throw new BadRequestException('This appointment can no longer be rescheduled');
    }
    const date = new Date(preferredDate);
    if (Number.isNaN(date.getTime()) || date < new Date()) {
      throw new BadRequestException('Preferred date must be a valid future date');
    }

    await this.prisma.consultationRequest.update({
      where: { id },
      data: { preferredDate: date },
    });

    const otherUserId = request.patient.userId === user.userId ? request.doctor?.userId : request.patient.userId;
    if (otherUserId) {
      await this.notificationService.createNotification({
        userId: otherUserId,
        type: 'APPOINTMENT_RESCHEDULED',
        title: 'Appointment rescheduled',
        message: 'An appointment was rescheduled.',
        metadata: { consultationRequestId: id, preferredDate: date.toISOString() },
      });
    }

    await this.auditService.log({
      actorId: user.userId,
      actorRole: user.role,
      action: 'APPOINTMENT_RESCHEDULED',
      resourceType: 'consultation_request',
      resourceId: id,
      consultationRequestId: id,
      metadata: { preferredDate: date.toISOString() },
    });

    return { id, preferredDate: date };
  }
}
