import crypto from 'crypto';
import { prisma } from '../../database/prisma';
import { AppError } from '../../middleware/error-handler';
import { HTTP_STATUS } from '@cipher-kings/shared';

export const emergencyService = {
  async generateQR(userId: string) {
    const patient = await prisma.patient.findUnique({ where: { userId } });
    if (!patient) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Patient not found');
    // Deactivate existing active tokens
    await prisma.emergencyAccess.updateMany({
      where: { patientId: patient.id, isActive: true },
      data: { isActive: false },
    });
    const qrToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    const access = await prisma.emergencyAccess.create({
      data: { patientId: patient.id, qrToken, expiresAt },
    });
    return {
      id: access.id,
      patientId: access.patientId,
      qrToken: access.qrToken,
      isActive: access.isActive,
      accessedBy: access.accessedBy,
      txSignature: access.txSignature,
      createdAt: access.createdAt.toISOString(),
      expiresAt: access.expiresAt.toISOString(),
    };
  },

  async verifyQR(qrToken: string) {
    const access = await prisma.emergencyAccess.findUnique({
      where: { qrToken },
      include: {
        patient: {
          include: {
            user: { select: { name: true } },
            medicalRecords: { where: { encrypted: false }, take: 5, orderBy: { date: 'desc' } },
          },
        },
      },
    });
    if (!access) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Invalid emergency QR');
    if (!access.isActive || access.expiresAt < new Date())
      throw new AppError(HTTP_STATUS.GONE, 'Emergency access expired');
    return {
      patientName: access.patient.user.name,
      bloodGroup: access.patient.bloodGroup,
      allergies: access.patient.allergies,
      recentRecords: access.patient.medicalRecords.map((r) => ({
        type: r.type,
        title: r.title,
        date: r.date.toISOString().split('T')[0],
      })),
    };
  },

  async getMyTokens(userId: string) {
    const patient = await prisma.patient.findUnique({ where: { userId } });
    if (!patient) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Patient not found');
    const tokens = await prisma.emergencyAccess.findMany({
      where: { patientId: patient.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
    return tokens.map((t) => ({
      id: t.id,
      patientId: t.patientId,
      qrToken: t.qrToken,
      isActive: t.isActive,
      accessedBy: t.accessedBy,
      txSignature: t.txSignature,
      createdAt: t.createdAt.toISOString(),
      expiresAt: t.expiresAt.toISOString(),
    }));
  },
};
