import { prisma } from '../../database/prisma';
import { AppError } from '../../middleware/error-handler';
import { HTTP_STATUS } from '@cipher-kings/shared';

export const doctorsService = {
  async getProfile(userId: string) {
    const doctor = await prisma.doctor.findUnique({
      where: { userId },
      include: {
        user: {
          select: { id: true, name: true, email: true, walletAddress: true, avatarUrl: true },
        },
      },
    });
    if (!doctor) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Doctor profile not found');
    return {
      id: doctor.id,
      userId: doctor.userId,
      name: doctor.user.name,
      specialization: doctor.specialization,
      walletAddress: doctor.user.walletAddress,
      avatar: doctor.user.avatarUrl,
      licenseNo: doctor.licenseNo,
    };
  },

  async createProfile(userId: string, data: { specialization: string; licenseNo: string }) {
    const existing = await prisma.doctor.findUnique({ where: { userId } });
    if (existing) throw new AppError(HTTP_STATUS.CONFLICT, 'Doctor profile already exists');
    const doctor = await prisma.doctor.create({
      data: { userId, specialization: data.specialization, licenseNo: data.licenseNo },
      include: { user: { select: { id: true, name: true, walletAddress: true, avatarUrl: true } } },
    });
    return {
      id: doctor.id,
      userId: doctor.userId,
      name: doctor.user.name,
      specialization: doctor.specialization,
      walletAddress: doctor.user.walletAddress,
      avatar: doctor.user.avatarUrl,
      licenseNo: doctor.licenseNo,
    };
  },

  async getPatients(userId: string) {
    const doctor = await prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Doctor not found');
    const relations = await prisma.doctorPatient.findMany({
      where: { doctorId: doctor.id },
      include: {
        patient: {
          include: {
            user: { select: { name: true, walletAddress: true, avatarUrl: true } },
            medicalRecords: { select: { id: true } },
            appointments: { where: { doctorId: doctor.id }, orderBy: { date: 'desc' }, take: 1 },
          },
        },
      },
    });
    return relations.map((r) => {
      const age = Math.floor((Date.now() - r.patient.dateOfBirth.getTime()) / 31557600000);
      return {
        id: r.id,
        patientId: r.patientId,
        doctorId: r.doctorId,
        patientName: r.patient.user.name,
        walletAddress: r.patient.user.walletAddress ?? '',
        age,
        bloodGroup: r.patient.bloodGroup,
        primaryCondition: r.primaryCondition,
        consentStatus: r.consentStatus,
        consentExpiry: r.consentExpiry?.toISOString() ?? null,
        consentScopes: r.consentScopes,
        recordCount: r.patient.medicalRecords.length,
        lastVisit: r.patient.appointments[0]?.date.toISOString().split('T')[0] ?? null,
        urgencyFlag: r.urgencyFlag,
        todaySlot: r.todaySlot,
        visitType: r.visitType,
      };
    });
  },

  async getDashboardStats(userId: string) {
    const doctor = await prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Doctor not found');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const [totalPatients, todaysAppointments, pendingConsents, draftNotes] =
      await prisma.$transaction([
        prisma.doctorPatient.count({ where: { doctorId: doctor.id } }),
        prisma.appointment.count({
          where: { doctorId: doctor.id, date: { gte: today, lt: tomorrow } },
        }),
        prisma.accessRequest.count({ where: { doctorId: doctor.id, status: 'PENDING' } }),
        prisma.doctorNote.count({ where: { doctorId: doctor.id, status: 'DRAFT' } }),
      ]);
    return { totalPatients, todaysAppointments, pendingConsents, draftNotes };
  },
};
