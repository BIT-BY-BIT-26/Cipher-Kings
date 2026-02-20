import { prisma } from '../../database/prisma';
import { AppError } from '../../middleware/error-handler';
import { HTTP_STATUS } from '@cipher-kings/shared';

function formatNote(n: any) {
  return {
    id: n.id,
    doctorId: n.doctorId,
    patientId: n.patientId,
    patientName: '',
    type: n.type,
    title: n.title,
    date: n.date.toISOString().split('T')[0],
    status: n.status,
    content: n.content,
    txSignature: n.txSignature,
    ipfsCid: n.ipfsCid,
    createdAt: n.createdAt.toISOString(),
  };
}

export const doctorNotesService = {
  async findForDoctor(userId: string) {
    const doctor = await prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Doctor not found');
    const notes = await prisma.doctorNote.findMany({
      where: { doctorId: doctor.id },
      orderBy: { date: 'desc' },
    });
    // Fetch patient names
    const patientIds = [...new Set(notes.map((n) => n.patientId))];
    const patients = await prisma.patient.findMany({
      where: { id: { in: patientIds } },
      include: { user: { select: { name: true } } },
    });
    const nameMap = new Map(patients.map((p) => [p.id, p.user.name]));
    return notes.map((n) => ({ ...formatNote(n), patientName: nameMap.get(n.patientId) ?? '' }));
  },

  async create(userId: string, data: any) {
    const doctor = await prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Doctor not found');
    const note = await prisma.doctorNote.create({
      data: {
        doctorId: doctor.id,
        patientId: data.patientId,
        type: data.type,
        title: data.title,
        date: new Date(data.date),
        content: data.content,
      },
    });
    return formatNote(note);
  },

  async publish(id: string, data: { txSignature: string; ipfsCid: string }) {
    const updated = await prisma.doctorNote.update({
      where: { id },
      data: { status: 'PUBLISHED', txSignature: data.txSignature, ipfsCid: data.ipfsCid },
    });
    return formatNote(updated);
  },
};
