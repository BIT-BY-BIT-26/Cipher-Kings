import { prisma } from '../../database/prisma';
import { AppError } from '../../middleware/error-handler';
import { HTTP_STATUS } from '@cipher-kings/shared';

function formatRecord(r: any) {
  return {
    id: r.id,
    patientId: r.patientId,
    type: r.type,
    title: r.title,
    date: r.date.toISOString().split('T')[0],
    author: r.author,
    authorRole: r.authorRole,
    verificationStatus: r.verificationStatus,
    ipfsCid: r.ipfsCid,
    txSignature: r.txSignature,
    slot: r.slot,
    sha256Hash: r.sha256Hash,
    tags: r.tags,
    encrypted: r.encrypted,
    versions: (r.versions ?? []).map((v: any) => ({
      id: v.id,
      version: v.version,
      date: v.date.toISOString().split('T')[0],
      txSignature: v.txSignature,
      ipfsCid: v.ipfsCid,
      label: v.label,
    })),
    createdAt: r.createdAt.toISOString(),
  };
}

export const recordsService = {
  async findByPatient(userId: string, type?: string) {
    const patient = await prisma.patient.findUnique({ where: { userId } });
    if (!patient) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Patient not found');
    const where: any = { patientId: patient.id };
    if (type) where.type = type;
    const records = await prisma.medicalRecord.findMany({
      where,
      include: { versions: { orderBy: { version: 'desc' } } },
      orderBy: { date: 'desc' },
    });
    return records.map(formatRecord);
  },

  async findById(id: string) {
    const record = await prisma.medicalRecord.findUnique({
      where: { id },
      include: { versions: { orderBy: { version: 'desc' } } },
    });
    if (!record) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Record not found');
    return formatRecord(record);
  },

  async create(userId: string, data: any) {
    const patient = await prisma.patient.findUnique({ where: { userId } });
    if (!patient) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Patient not found');
    const record = await prisma.medicalRecord.create({
      data: {
        patientId: patient.id,
        type: data.type,
        title: data.title,
        date: new Date(data.date),
        author: data.author,
        authorRole: data.authorRole,
        ipfsCid: data.ipfsCid,
        txSignature: data.txSignature,
        slot: data.slot,
        sha256Hash: data.sha256Hash,
        tags: data.tags ?? [],
        encrypted: data.encrypted ?? true,
        versions: {
          create: {
            version: 1,
            date: new Date(data.date),
            txSignature: data.txSignature,
            ipfsCid: data.ipfsCid,
            label: 'Initial upload',
          },
        },
      },
      include: { versions: true },
    });
    return formatRecord(record);
  },
};
