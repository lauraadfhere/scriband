import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type CacheEntry = { expires: number; value: unknown };

@Injectable()
export class DashboardService {
  private cache = new Map<string, CacheEntry>();
  private readonly ttlMs = 20_000;

  constructor(private prisma: PrismaService) {}

  private getCached<T>(key: string): T | null {
    const hit = this.cache.get(key);
    if (!hit) return null;
    if (Date.now() > hit.expires) {
      this.cache.delete(key);
      return null;
    }
    return hit.value as T;
  }

  private setCache(key: string, value: unknown) {
    this.cache.set(key, { expires: Date.now() + this.ttlMs, value });
  }

  invalidateUser(userId: string) {
    for (const key of this.cache.keys()) {
      if (key.includes(userId)) this.cache.delete(key);
    }
  }

  async getPatientDashboard(userId: string) {
    const cacheKey = `patient:${userId}`;
    const cached = this.getCached<any>(cacheKey);
    if (cached) return cached;

    const patient = await this.prisma.patient.findUnique({
      where: { userId },
      select: {
        id: true,
        user: {
          select: {
            email: true,
            profile: { select: { firstName: true, lastName: true } },
          },
        },
      },
    });
    if (!patient) throw new NotFoundException('Patient profile not found');

    const data = await this.buildPatientDashboard(patient);
    this.setCache(cacheKey, data);
    return data;
  }

  private async buildPatientDashboard(patient: {
    id: string;
    user: {
      email: string;
      profile: { firstName: string | null; lastName: string | null } | null;
    };
  }) {
    const now = new Date();
    const doctorSelect = {
      id: true,
      specialization: true,
      rating: true,
      bio: true,
      consultationFee: true,
      availableForOnline: true,
      user: { select: { profile: { select: { firstName: true, lastName: true, avatarUrl: true } } } },
    } as const;

    const [
      consultations,
      consultationCount,
      appointments,
      prescriptions,
      medicalRecords,
      labResults,
    ] = await Promise.all([
      this.prisma.consultationRequest.findMany({
        where: { patientId: patient.id },
        select: {
          id: true,
          status: true,
          specialization: true,
          consultationType: true,
          preferredDate: true,
          createdAt: true,
          meetingUrl: true,
          doctorResponse: true,
          doctorRespondedAt: true,
          quotedPrice: true,
          doctor: { select: doctorSelect },
        },
        orderBy: { createdAt: 'desc' },
        take: 12,
      }),
      this.prisma.consultationRequest.count({ where: { patientId: patient.id } }),
      this.prisma.appointment.findMany({
        where: {
          patientId: patient.id,
          status: { in: ['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS'] },
          scheduledAt: { gte: now },
        },
        select: {
          id: true,
          scheduledAt: true,
          consultationType: true,
          status: true,
          doctor: { select: doctorSelect },
        },
        orderBy: { scheduledAt: 'asc' },
        take: 8,
      }),
      this.prisma.prescription.count({
        where: { patientId: patient.id, status: 'PENDING' },
      }),
      this.prisma.medicalRecord.count({ where: { patientId: patient.id } }),
      this.prisma.labResult.count({ where: { patientId: patient.id } }),
    ]);

    const upcomingFromConsults = consultations
      .filter(
        (c) =>
          c.preferredDate &&
          c.preferredDate >= now &&
          !['REJECTED', 'CANCELLED', 'COMPLETED'].includes(c.status),
      )
      .slice(0, 5)
      .map((c) => this.mapConsultationAsAppointment(c));

    const upcomingAppointments = [
      ...appointments.map((a) => ({
        id: a.id,
        source: 'appointment' as const,
        doctor: this.doctorName(a.doctor),
        specialty: a.doctor.specialization?.[0] || 'General',
        date: a.scheduledAt.toISOString(),
        type: a.consultationType,
        status: a.status,
        href: '/patient/appointments',
      })),
      ...upcomingFromConsults,
    ].slice(0, 8);

    const recentConsultations = consultations.slice(0, 8).map((c) => ({
      id: c.id,
      doctor: c.doctor ? this.doctorName(c.doctor) : 'Manual Review',
      specialty: c.specialization,
      status: c.status,
      meetingUrl: c.meetingUrl || null,
      doctorResponse: c.doctorResponse || null,
      doctorRespondedAt: c.doctorRespondedAt?.toISOString() || null,
      quotedPrice: c.quotedPrice,
      createdAt: c.createdAt.toISOString(),
      href: `/patient/consultations/${c.id}`,
    }));

    const myDoctorsMap = new Map<
      string,
      {
        id: string;
        name: string;
        specialty: string;
        specialties: string[];
        rating: number;
        bio: string | null;
        consultationFee: number;
        availableForOnline: boolean;
        avatarUrl: string | null;
        cases: number;
      }
    >();

    for (const c of consultations) {
      if (!c.doctor) continue;
      const existing = myDoctorsMap.get(c.doctor.id);
      if (existing) {
        existing.cases += 1;
        continue;
      }
      myDoctorsMap.set(c.doctor.id, {
        id: c.doctor.id,
        name: this.doctorName(c.doctor),
        specialty: c.doctor.specialization?.[0] || c.specialization,
        specialties: c.doctor.specialization || [],
        rating: c.doctor.rating || 0,
        bio: c.doctor.bio || null,
        consultationFee: c.doctor.consultationFee,
        availableForOnline: c.doctor.availableForOnline,
        avatarUrl: c.doctor.user?.profile?.avatarUrl || null,
        cases: 1,
      });
    }

    return {
      profile: {
        firstName: patient.user.profile?.firstName || '',
        lastName: patient.user.profile?.lastName || '',
        email: patient.user.email,
      },
      stats: {
        upcomingAppointments: upcomingAppointments.length,
        activePrescriptions: prescriptions,
        recentConsultations: consultationCount,
        healthRecords: medicalRecords + labResults,
      },
      upcomingAppointments,
      recentConsultations,
      myDoctors: Array.from(myDoctorsMap.values()),
    };
  }

  async getDoctorDashboard(userId: string, doctorId?: string) {
    if (!doctorId) throw new ForbiddenException('Doctor profile required');

    const cacheKey = `doctor:${doctorId}`;
    const cached = this.getCached<any>(cacheKey);
    if (cached) return cached;

    const doctor = await this.prisma.doctor.findUnique({
      where: { id: doctorId },
      select: {
        id: true,
        specialization: true,
        rating: true,
        totalReviews: true,
        user: {
          select: {
            email: true,
            profile: { select: { firstName: true, lastName: true } },
          },
        },
      },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    const startOfMonth = new Date(startOfDay.getFullYear(), startOfDay.getMonth(), 1);

    const patientSelect = {
      id: true,
      user: { select: { profile: { select: { firstName: true, lastName: true } } } },
    } as const;

    const pendingStatuses = ['PENDING', 'IN_REVIEW', 'PAID', 'AWAITING_PAYMENT'] as const;

    const [todayAppointments, pendingConsultations, recentConsultations, pendingCount, monthPaid, patientGroups] =
      await Promise.all([
        this.prisma.appointment.findMany({
          where: { doctorId, scheduledAt: { gte: startOfDay, lte: endOfDay } },
          select: {
            id: true,
            scheduledAt: true,
            consultationType: true,
            notes: true,
            status: true,
            patient: { select: patientSelect },
          },
          orderBy: { scheduledAt: 'asc' },
          take: 15,
        }),
        this.prisma.consultationRequest.findMany({
          where: {
            OR: [
              { doctorId, status: { in: [...pendingStatuses] } },
              {
                doctorId: null,
                requestType: 'MANUAL_REVIEW',
                specialization: { in: doctor.specialization },
                status: 'PENDING',
              },
            ],
          },
          select: {
            id: true,
            status: true,
            specialization: true,
            consultationType: true,
            reason: true,
            preferredDate: true,
            createdAt: true,
            meetingUrl: true,
            doctorResponse: true,
            patient: { select: patientSelect },
          },
          orderBy: { createdAt: 'desc' },
          take: 12,
        }),
        this.prisma.consultationRequest.findMany({
          where: { doctorId },
          select: {
            id: true,
            preferredDate: true,
            consultationType: true,
            reason: true,
            status: true,
            patient: { select: patientSelect },
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        }),
        this.prisma.consultationRequest.count({
          where: {
            OR: [
              { doctorId, status: { in: [...pendingStatuses] } },
              {
                doctorId: null,
                requestType: 'MANUAL_REVIEW',
                specialization: { in: doctor.specialization },
                status: 'PENDING',
              },
            ],
          },
        }),
        this.prisma.consultationRequest.aggregate({
          where: {
            doctorId,
            paymentStatus: 'PAID',
            paidAt: { gte: startOfMonth },
          },
          _sum: { quotedPrice: true },
          _count: true,
        }),
        this.prisma.consultationRequest.groupBy({
          by: ['patientId'],
          where: { doctorId },
          _count: true,
        }),
      ]);

    const schedule = [
      ...todayAppointments.map((a) => ({
        id: a.id,
        patient: this.patientName(a.patient),
        time: a.scheduledAt.toISOString(),
        type: a.consultationType,
        condition: a.notes || 'Appointment',
        status: a.status.toLowerCase(),
        href: '/doctor/appointments',
      })),
      ...recentConsultations
        .filter(
          (c) =>
            c.preferredDate &&
            c.preferredDate >= startOfDay &&
            c.preferredDate <= endOfDay,
        )
        .map((c) => ({
          id: c.id,
          patient: this.patientName(c.patient),
          time: c.preferredDate!.toISOString(),
          type: c.consultationType,
          condition: c.reason,
          status: c.status.toLowerCase(),
          href: `/doctor/consultations`,
        })),
    ];

    const data = {
      profile: {
        firstName: doctor.user.profile?.firstName || '',
        lastName: doctor.user.profile?.lastName || '',
        email: doctor.user.email,
        specialization: doctor.specialization,
      },
      stats: {
        todaysPatients: schedule.length || todayAppointments.length,
        pendingConsultations: pendingCount,
        monthEarnings: monthPaid._sum.quotedPrice || 0,
        totalPatients: patientGroups.length,
        rating: doctor.rating,
        totalReviews: doctor.totalReviews || 0,
      },
      todaySchedule: schedule.slice(0, 10),
      pendingConsultations: pendingConsultations.slice(0, 8).map((c) => ({
        id: c.id,
        patient: this.patientName(c.patient),
        submitted: c.createdAt.toISOString(),
        priority: c.status === 'PENDING' ? 'high' : 'medium',
        status: c.status,
        specialization: c.specialization,
        meetingUrl: c.meetingUrl || null,
        doctorResponse: c.doctorResponse || null,
        href: '/doctor/consultations',
      })),
    };

    this.setCache(cacheKey, data);
    return data;
  }

  async getAdminDashboard() {
    const cacheKey = 'admin:overview';
    const cached = this.getCached<any>(cacheKey);
    if (cached) return cached;

    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

    const [
      totalUsers,
      totalPatients,
      totalDoctors,
      verifiedDoctors,
      pendingDoctors,
      consultations,
      diagnoses,
      paidThisMonth,
      recentUsers,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.patient.count(),
      this.prisma.doctor.count(),
      this.prisma.doctor.count({ where: { isVerified: true } }),
      this.prisma.doctor.count({ where: { isVerified: false } }),
      this.prisma.consultationRequest.count(),
      this.prisma.consultationRequest.count({ where: { status: { in: ['COMPLETED', 'REPORT_READY'] } } }),
      this.prisma.consultationRequest.aggregate({
        where: { paymentStatus: 'PAID', paidAt: { gte: monthStart } },
        _sum: { quotedPrice: true },
      }),
      this.prisma.user.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        select: {
          role: true,
          email: true,
          isVerified: true,
          createdAt: true,
          profile: { select: { firstName: true, lastName: true } },
        },
      }),
    ]);

    const data = {
      stats: {
        totalUsers,
        totalPatients,
        activeDoctors: verifiedDoctors,
        pendingDoctors,
        totalDoctors,
        totalConsultations: consultations,
        totalDiagnoses: diagnoses,
        monthlyRevenue: paidThisMonth._sum.quotedPrice || 0,
      },
      pendingActions: [
        {
          id: 'verify-doctors',
          title: 'Doctor Verification',
          count: pendingDoctors,
          priority: pendingDoctors > 0 ? 'high' : 'low',
          href: '/admin/doctors',
        },
        {
          id: 'consultations',
          title: 'Consultation Requests',
          count: consultations,
          priority: 'medium',
          href: '/admin/dashboard',
        },
      ],
      recentActivities: recentUsers.map((u) => ({
        action: `New ${u.role.toLowerCase()} registered`,
        user: `${u.profile?.firstName || ''} ${u.profile?.lastName || ''}`.trim() || u.email,
        time: u.createdAt.toISOString(),
        status: u.isVerified ? 'success' : 'warning',
      })),
    };

    this.setCache(cacheKey, data);
    return data;
  }

  async getDoctorPatients(doctorId?: string) {
    if (!doctorId) throw new ForbiddenException('Doctor profile required');

    const cacheKey = `doctor-patients:${doctorId}`;
    const cached = this.getCached<any>(cacheKey);
    if (cached) return cached;

    const groups = await this.prisma.consultationRequest.groupBy({
      by: ['patientId'],
      where: { doctorId },
      _count: { _all: true },
      _max: { updatedAt: true },
    });

    if (groups.length === 0) {
      const empty = { patients: [], stats: { total: 0, active: 0, followUp: 0 } };
      this.setCache(cacheKey, empty);
      return empty;
    }

    const patientIds = groups.map((g) => g.patientId);
    const [patients, latest] = await Promise.all([
      this.prisma.patient.findMany({
        where: { id: { in: patientIds } },
        select: {
          id: true,
          user: {
            select: {
              email: true,
              profile: { select: { firstName: true, lastName: true } },
            },
          },
        },
      }),
      this.prisma.consultationRequest.findMany({
        where: { doctorId, patientId: { in: patientIds } },
        select: { patientId: true, specialization: true, status: true, updatedAt: true },
        orderBy: { updatedAt: 'desc' },
        take: patientIds.length * 2,
      }),
    ]);

    const latestByPatient = new Map<string, (typeof latest)[0]>();
    for (const row of latest) {
      if (!latestByPatient.has(row.patientId)) latestByPatient.set(row.patientId, row);
    }

    const countByPatient = new Map(groups.map((g) => [g.patientId, g._count._all]));

    const mapped = patients.map((p) => {
      const last = latestByPatient.get(p.id);
      const status =
        last && ['COMPLETED', 'REPORT_READY'].includes(last.status) ? 'follow-up' : 'active';
      return {
        id: p.id,
        name: this.patientName(p),
        email: p.user.email,
        lastVisit: (last?.updatedAt || groups.find((g) => g.patientId === p.id)?._max.updatedAt || new Date()).toISOString(),
        condition: last?.specialization || 'General',
        status,
        consultations: countByPatient.get(p.id) || 0,
      };
    });

    mapped.sort((a, b) => b.lastVisit.localeCompare(a.lastVisit));

    const data = {
      patients: mapped,
      stats: {
        total: mapped.length,
        active: mapped.filter((p) => p.status === 'active').length,
        followUp: mapped.filter((p) => p.status === 'follow-up').length,
      },
    };
    this.setCache(cacheKey, data);
    return data;
  }

  private doctorName(doctor: {
    user?: { profile?: { firstName?: string | null; lastName?: string | null } | null } | null;
  }) {
    const first = doctor.user?.profile?.firstName || '';
    const last = doctor.user?.profile?.lastName || '';
    const name = `${first} ${last}`.trim();
    return name ? `Dr. ${name}` : 'Doctor';
  }

  private patientName(patient: {
    user?: { profile?: { firstName?: string | null; lastName?: string | null } | null } | null;
  }) {
    const first = patient.user?.profile?.firstName || '';
    const last = patient.user?.profile?.lastName || '';
    return `${first} ${last}`.trim() || 'Patient';
  }

  private mapConsultationAsAppointment(c: {
    id: string;
    doctor: any;
    specialization: string;
    preferredDate: Date | null;
    consultationType: string;
    status: string;
  }) {
    return {
      id: c.id,
      source: 'consultation' as const,
      doctor: c.doctor ? this.doctorName(c.doctor) : 'Manual Review',
      specialty: c.specialization,
      date: c.preferredDate!.toISOString(),
      type: c.consultationType,
      status: c.status,
      href: `/patient/consultations/${c.id}`,
    };
  }
}
