import { prisma } from '../../database/prisma';
import { AppError } from '../../middleware/error-handler';
import { HTTP_STATUS } from '@cipher-kings/shared';

function formatAppointment(a: any) {
  return {
    id: a.id,
    doctorId: a.doctorId,
    doctorName: a.doctor?.user?.name ?? '',
    doctorSpecialization: a.doctor?.specialization ?? '',
    patientId: a.patientId,
    patientName: a.patient?.user?.name ?? '',
    date: a.date.toISOString().split('T')[0],
    time: a.time,
    status: a.status,
    visitType: a.visitType,
    createdAt: a.createdAt.toISOString(),
  };
}

const appointmentIncludes = {
  doctor: { include: { user: { select: { name: true } } } },
  patient: { include: { user: { select: { name: true } } } },
};

export const appointmentsService = {
  async findForPatient(userId: string) {
    const patient = await prisma.patient.findUnique({ where: { userId } });
    if (!patient) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Patient not found');
    const appointments = await prisma.appointment.findMany({
      where: { patientId: patient.id },
      include: appointmentIncludes,
      orderBy: { date: 'desc' },
    });
    return appointments.map(formatAppointment);
  },

  async findForDoctor(userId: string) {
    const doctor = await prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Doctor not found');
    const appointments = await prisma.appointment.findMany({
      where: { doctorId: doctor.id },
      include: appointmentIncludes,
      orderBy: { date: 'desc' },
    });
    return appointments.map(formatAppointment);
  },

  async create(userId: string, data: any) {
    const patient = await prisma.patient.findUnique({ where: { userId } });
    if (!patient) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Patient not found');
    const appointment = await prisma.appointment.create({
      data: {
        patientId: patient.id,
        doctorId: data.doctorId,
        date: new Date(data.date),
        time: data.time,
        visitType: data.visitType ?? 'IN_PERSON',
      },
      include: appointmentIncludes,
    });
    return formatAppointment(appointment);
  },

  async updateStatus(id: string, status: string) {
    const updated = await prisma.appointment.update({
      where: { id },
      data: { status: status as any },
      include: appointmentIncludes,
    });
    return formatAppointment(updated);
  },
};
