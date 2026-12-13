import { ForbiddenException, BadRequestException, NotFoundException } from '@nestjs/common';
import { ConsultationService } from './consultation.service';

process.env.FILE_ENCRYPTION_SECRET = process.env.FILE_ENCRYPTION_SECRET || 'test-secret-key-with-32-plus-chars';

const PATIENT_USER = 'patient-user-1';
const DOCTOR_USER = 'doctor-user-1';
const STRANGER = 'stranger-1';
const REQUEST_ID = 'req-1';

const baseRequest = {
  id: REQUEST_ID,
  patientId: 'pat-1',
  doctorId: 'doc-1',
  status: 'IN_REVIEW',
  patient: { id: 'pat-1', userId: PATIENT_USER, user: { profile: { firstName: 'Pat', lastName: 'One' } } },
  doctor: { id: 'doc-1', userId: DOCTOR_USER, user: { profile: { firstName: 'Doc', lastName: 'Two' } } },
};

function makeService(overrides: Record<string, any> = {}) {
  const prisma: any = {
    consultationRequest: { findUnique: jest.fn().mockResolvedValue(baseRequest) },
    patient: { findUnique: jest.fn().mockResolvedValue({ id: 'pat-1', userId: PATIENT_USER }) },
    consultationFile: {
      findUnique: jest.fn().mockResolvedValue(null),
      findFirst: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockImplementation(async ({ data }) => ({ id: 'file-1', ...data })),
    },
    consultationMessage: {
      findMany: jest.fn().mockResolvedValue([]),
      updateMany: jest.fn().mockResolvedValue({ count: 0 }),
      create: jest.fn().mockImplementation(async ({ data }) => ({ id: 'msg-1', createdAt: new Date(), ...data })),
    },
    ...overrides.prisma,
  };
  const notificationService = { createNotification: jest.fn().mockResolvedValue({}) };
  const auditService = { log: jest.fn().mockResolvedValue({}) };
  const r2Service = { uploadFile: jest.fn().mockResolvedValue({ key: 'stored-key' }) };
  const service = new ConsultationService(prisma, notificationService as any, {} as any, auditService as any, r2Service as any);
  return { service, prisma, notificationService, auditService, r2Service };
}

const pdfFile: Express.Multer.File = {
  fieldname: 'files',
  originalname: 'lab.pdf',
  encoding: '7bit',
  mimetype: 'application/pdf',
  size: 12,
  buffer: Buffer.from('fake pdf'),
  stream: null as any,
  destination: '',
  filename: '',
  path: '',
};

describe('ConsultationService — document tracking ids', () => {
  it('assigns a DOC-XXXXXXXX tracking id on upload', async () => {
    const { service } = makeService();
    const result = await service.uploadEncryptedFile(REQUEST_ID, pdfFile, PATIENT_USER);
    expect(result.trackingId).toMatch(/^DOC-[0-9A-F]{8}$/);
  });

  it('persists the tracking id on the file row', async () => {
    const { service, prisma } = makeService();
    await service.uploadEncryptedFile(REQUEST_ID, pdfFile, PATIENT_USER);
    expect(prisma.consultationFile.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ trackingId: expect.stringMatching(/^DOC-/) }) }),
    );
  });

  it('rejects uploads from non-participants', async () => {
    const { service, prisma } = makeService();
    prisma.patient.findUnique.mockResolvedValue({ id: 'other-patient', userId: STRANGER });
    await expect(service.uploadEncryptedFile(REQUEST_ID, pdfFile, STRANGER)).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rejects patient uploads before doctor acceptance', async () => {
    const { service, prisma } = makeService();
    prisma.consultationRequest.findUnique.mockResolvedValue({ ...baseRequest, status: 'PENDING' });
    await expect(service.uploadEncryptedFile(REQUEST_ID, pdfFile, PATIENT_USER)).rejects.toBeInstanceOf(BadRequestException);
  });
});

describe('ConsultationService — case messages', () => {
  it('returns messages for the patient participant', async () => {
    const { service, prisma } = makeService();
    prisma.consultationMessage.findMany.mockResolvedValue([
      {
        id: 'm1',
        body: 'Hello',
        senderId: PATIENT_USER,
        createdAt: new Date('2026-01-01'),
        readAt: null,
        sender: { email: 'p@demo.com', profile: { firstName: 'Pat', lastName: 'One' } },
        attachment: null,
      },
    ]);
    const result = await service.getMessages(REQUEST_ID, PATIENT_USER, 'PATIENT');
    expect(result.messages).toHaveLength(1);
    expect(result.messages[0].mine).toBe(true);
    expect(result.messages[0].senderName).toBe('Pat One');
  });

  it('marks the other party’s messages as read', async () => {
    const { service, prisma } = makeService();
    await service.getMessages(REQUEST_ID, PATIENT_USER, 'PATIENT');
    expect(prisma.consultationMessage.updateMany).toHaveBeenCalledWith({
      where: { consultationRequestId: REQUEST_ID, senderId: { not: PATIENT_USER }, readAt: null },
      data: { readAt: expect.any(Date) },
    });
  });

  it('denies message access to non-participants', async () => {
    const { service } = makeService();
    await expect(service.getMessages(REQUEST_ID, STRANGER, 'PATIENT')).rejects.toBeInstanceOf(ForbiddenException);
    await expect(service.postMessage(REQUEST_ID, STRANGER, 'PATIENT', 'hi')).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('allows an admin to read messages', async () => {
    const { service } = makeService();
    const result = await service.getMessages(REQUEST_ID, STRANGER, 'ADMIN');
    expect(result.messages).toEqual([]);
  });

  it('posts a message and notifies the other participant', async () => {
    const { service, prisma, notificationService } = makeService();
    await service.postMessage(REQUEST_ID, PATIENT_USER, 'PATIENT', 'Question for my doctor');
    expect(prisma.consultationMessage.create).toHaveBeenCalledWith({
      data: { consultationRequestId: REQUEST_ID, senderId: PATIENT_USER, body: 'Question for my doctor', attachmentFileId: null },
    });
    expect(notificationService.createNotification).toHaveBeenCalledWith(
      expect.objectContaining({ userId: DOCTOR_USER, type: 'CASE_MESSAGE' }),
    );
  });

  it('rejects an attachment that does not belong to the case', async () => {
    const { service } = makeService();
    await expect(
      service.postMessage(REQUEST_ID, PATIENT_USER, 'PATIENT', 'hi', 'foreign-file'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});

describe('ConsultationService — case access', () => {
  it('throws NotFoundException for unknown cases', async () => {
    const { service, prisma } = makeService();
    prisma.consultationRequest.findUnique.mockResolvedValue(null);
    await expect(service.getRequestById('nope', PATIENT_USER, 'PATIENT')).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.getMessages('nope', PATIENT_USER, 'PATIENT')).rejects.toBeInstanceOf(NotFoundException);
  });
});
