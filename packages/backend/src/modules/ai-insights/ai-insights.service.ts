import { prisma } from '../../database/prisma';
import { AppError } from '../../middleware/error-handler';
import { HTTP_STATUS } from '@cipher-kings/shared';

function formatInsight(i: any) {
  return {
    id: i.id,
    patientId: i.patientId,
    title: i.title,
    summary: i.summary,
    confidence: i.confidence,
    modelVersion: i.modelVersion,
    topFeatures: i.topFeatures,
    shortExplain: i.shortExplain,
    detailedExplain: i.detailedExplain,
    createdAt: i.createdAt.toISOString(),
  };
}

export const aiInsightsService = {
  async findForPatient(userId: string) {
    const patient = await prisma.patient.findUnique({ where: { userId } });
    if (!patient) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Patient not found');
    const insights = await prisma.aIInsight.findMany({
      where: { patientId: patient.id },
      orderBy: { createdAt: 'desc' },
    });
    return insights.map(formatInsight);
  },

  async findById(id: string) {
    const insight = await prisma.aIInsight.findUnique({ where: { id } });
    if (!insight) throw new AppError(HTTP_STATUS.NOT_FOUND, 'Insight not found');
    return formatInsight(insight);
  },

  async create(data: any) {
    const insight = await prisma.aIInsight.create({ data });
    return formatInsight(insight);
  },
};
