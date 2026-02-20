import { prisma } from '../../database/prisma';
import { AppError } from '../../middleware/error-handler';
import { HTTP_STATUS } from '@cipher-kings/shared';

function formatAccess(r: any) {
  return {
    id: r.id,
    patientId: r.patientId,
    doctorId: r.doctorId,
    doctorName: r.doctor?.user?.name ?? '',
    doctorSpecialization: r.doctor?.specialization ?? '',
    doctorWallet: r.doctor?.user?.walletAddress ?? '',
    reason: r.reason,
    fieldsRequested: r.fieldsRequested,
    duration: r.duration,
    status: r.status,
    scopes: r.scopes,
    pdaAddress: r.pdaAddress,
    previousTxHash: r.previousTxHash,
    createdAt: r.createdAt.toISOString(),
  };
}

export const permissionsService = {
  async getForPatient(userId: string) {
    const patient = await prisma.patient.findUnique({ where: { userId } });
    if (!patient) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Patient not found');
    const requests = await prisma.accessRequest.findMany({
      where: { patientId: patient.id },
      include: { doctor: { include: { user: { select: { name: true, walletAddress: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
    return requests.map(formatAccess);
  },

  async getForDoctor(userId: string) {
    const doctor = await prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Doctor not found');
    const requests = await prisma.accessRequest.findMany({
      where: { doctorId: doctor.id },
      include: { doctor: { include: { user: { select: { name: true, walletAddress: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
    return requests.map(formatAccess);
  },

  async createRequest(userId: string, data: any) {
    const doctor = await prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Doctor not found');
    const request = await prisma.accessRequest.create({
      data: {
        doctorId: doctor.id,
        patientId: data.patientId,
        reason: data.reason,
        fieldsRequested: data.fieldsRequested,
        duration: data.duration,
        scopes: data.scopes ?? ['read'],
      },
      include: { doctor: { include: { user: { select: { name: true, walletAddress: true } } } } },
    });
    return formatAccess(request);
  },

  async updateStatus(
    id: string,
    userId: string,
    data: { status: string; pdaAddress?: string; previousTxHash?: string },
  ) {
    const patient = await prisma.patient.findUnique({ where: { userId } });
    if (!patient) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Patient not found');
    const existing = await prisma.accessRequest.findUnique({ where: { id } });
    if (!existing || existing.patientId !== patient.id)
      throw new AppError(HTTP_STATUS.NOT_FOUND, 'Access request not found');
    const updated = await prisma.accessRequest.update({
      where: { id },
      data: {
        status: data.status as any,
        pdaAddress: data.pdaAddress,
        previousTxHash: data.previousTxHash,
      },
      include: { doctor: { include: { user: { select: { name: true, walletAddress: true } } } } },
    });
    return formatAccess(updated);
  },
};
