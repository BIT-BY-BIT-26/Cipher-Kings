import { prisma } from '../../database/prisma';
import { AppError } from '../../middleware/error-handler';
import { HTTP_STATUS } from '@cipher-kings/shared';

function formatPrescription(p: any) {
  return {
    id: p.id,
    prescriptionId: p.prescriptionId,
    doctorId: p.doctorId,
    doctorName: p.doctor?.user?.name ?? '',
    patientId: p.patientId,
    patientName: p.patient?.user?.name ?? '',
    date: p.date.toISOString().split('T')[0],
    diagnosis: p.diagnosis,
    medications: (p.medications ?? []).map((m: any) => ({
      id: m.id,
      name: m.name,
      dosage: m.dosage,
      frequency: m.frequency,
      duration: m.duration,
      sideEffects: m.sideEffects,
    })),
    status: p.status,
    txSignature: p.txSignature,
    pdaAddress: p.pdaAddress,
    createdAt: p.createdAt.toISOString(),
  };
}

const prescriptionIncludes = {
  doctor: { include: { user: { select: { name: true } } } },
  patient: { include: { user: { select: { name: true } } } },
  medications: true,
};

export const prescriptionsService = {
  async findForPatient(userId: string) {
    const patient = await prisma.patient.findUnique({ where: { userId } });
    if (!patient) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Patient not found');
    const prescriptions = await prisma.prescription.findMany({
      where: { patientId: patient.id },
      include: prescriptionIncludes,
      orderBy: { date: 'desc' },
    });
    return prescriptions.map(formatPrescription);
  },

  async findForDoctor(userId: string) {
    const doctor = await prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Doctor not found');
    const prescriptions = await prisma.prescription.findMany({
      where: { doctorId: doctor.id },
      include: prescriptionIncludes,
      orderBy: { date: 'desc' },
    });
    return prescriptions.map(formatPrescription);
  },

  async findById(id: string) {
    const prescription = await prisma.prescription.findUnique({
      where: { id },
      include: prescriptionIncludes,
    });
    if (!prescription) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Prescription not found');
    return formatPrescription(prescription);
  },

  async create(userId: string, data: any) {
    const doctor = await prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Doctor not found');
    const prescription = await prisma.prescription.create({
      data: {
        doctorId: doctor.id,
        patientId: data.patientId,
        date: new Date(data.date),
        diagnosis: data.diagnosis,
        status: data.status ?? 'DRAFT',
        txSignature: data.txSignature,
        pdaAddress: data.pdaAddress,
        medications: {
          create: data.medications.map((m: any) => ({
            name: m.name,
            dosage: m.dosage,
            frequency: m.frequency,
            duration: m.duration,
            sideEffects: m.sideEffects ?? [],
          })),
        },
      },
      include: prescriptionIncludes,
    });
    return formatPrescription(prescription);
  },

  async updateStatus(id: string, status: string) {
    const updated = await prisma.prescription.update({
      where: { id },
      data: { status: status as any },
      include: prescriptionIncludes,
    });
    return formatPrescription(updated);
  },
};
