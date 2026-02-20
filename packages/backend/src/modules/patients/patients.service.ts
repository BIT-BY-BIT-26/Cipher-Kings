import { prisma } from '../../database/prisma';
import { AppError } from '../../middleware/error-handler';
import { HTTP_STATUS } from '@cipher-kings/shared';

export const patientsService = {
  async getProfile(userId: string) {
    const patient = await prisma.patient.findUnique({
      where: { userId },
      include: {
        user: {
          select: { id: true, name: true, email: true, walletAddress: true, avatarUrl: true },
        },
      },
    });
    if (!patient) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Patient profile not found');
    return {
      id: patient.id,
      userId: patient.userId,
      name: patient.user.name,
      walletAddress: patient.user.walletAddress,
      avatar: patient.user.avatarUrl,
      dateOfBirth: patient.dateOfBirth.toISOString().split('T')[0],
      bloodGroup: patient.bloodGroup,
      allergies: patient.allergies,
    };
  },

  async createProfile(
    userId: string,
    data: { dateOfBirth: string; bloodGroup: string; allergies?: string[] },
  ) {
    const existing = await prisma.patient.findUnique({ where: { userId } });
    if (existing) throw new AppError(HTTP_STATUS.CONFLICT, 'Patient profile already exists');
    const patient = await prisma.patient.create({
      data: {
        userId,
        dateOfBirth: new Date(data.dateOfBirth),
        bloodGroup: data.bloodGroup,
        allergies: data.allergies ?? [],
      },
      include: { user: { select: { id: true, name: true, walletAddress: true, avatarUrl: true } } },
    });
    return {
      id: patient.id,
      userId: patient.userId,
      name: patient.user.name,
      walletAddress: patient.user.walletAddress,
      avatar: patient.user.avatarUrl,
      dateOfBirth: patient.dateOfBirth.toISOString().split('T')[0],
      bloodGroup: patient.bloodGroup,
      allergies: patient.allergies,
    };
  },

  async updateProfile(
    userId: string,
    data: { dateOfBirth?: string; bloodGroup?: string; allergies?: string[] },
  ) {
    const patient = await prisma.patient.findUnique({ where: { userId } });
    if (!patient) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Patient profile not found');
    const updated = await prisma.patient.update({
      where: { userId },
      data: {
        ...(data.dateOfBirth && { dateOfBirth: new Date(data.dateOfBirth) }),
        ...(data.bloodGroup && { bloodGroup: data.bloodGroup }),
        ...(data.allergies && { allergies: data.allergies }),
      },
      include: { user: { select: { id: true, name: true, walletAddress: true, avatarUrl: true } } },
    });
    return {
      id: updated.id,
      userId: updated.userId,
      name: updated.user.name,
      walletAddress: updated.user.walletAddress,
      avatar: updated.user.avatarUrl,
      dateOfBirth: updated.dateOfBirth.toISOString().split('T')[0],
      bloodGroup: updated.bloodGroup,
      allergies: updated.allergies,
    };
  },

  async getDashboardStats(userId: string) {
    const patient = await prisma.patient.findUnique({ where: { userId } });
    if (!patient) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Patient not found');
    const [totalRecords, activeConsents, upcomingAppointments, aiInsightsCount] =
      await prisma.$transaction([
        prisma.medicalRecord.count({ where: { patientId: patient.id } }),
        prisma.accessRequest.count({ where: { patientId: patient.id, status: 'ACTIVE' } }),
        prisma.appointment.count({
          where: {
            patientId: patient.id,
            status: { in: ['REQUESTED', 'APPROVED'] },
            date: { gte: new Date() },
          },
        }),
        prisma.aIInsight.count({ where: { patientId: patient.id } }),
      ]);
    return { totalRecords, activeConsents, upcomingAppointments, aiInsightsCount };
  },
};
