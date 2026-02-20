import { prisma } from '../../database/prisma';

export const auditService = {
  async findByUser(userId: string) {
    const logs = await prisma.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return logs.map((l) => ({
      id: l.id,
      action: l.action,
      actor: l.actor,
      actorRole: l.actorRole,
      txSignature: l.txSignature,
      details: l.details,
      slot: l.slot,
      createdAt: l.createdAt.toISOString(),
    }));
  },

  async findAll(page: number, limit: number) {
    const [logs, total] = await prisma.$transaction([
      prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.auditLog.count(),
    ]);
    return {
      data: logs.map((l) => ({
        id: l.id,
        action: l.action,
        actor: l.actor,
        actorRole: l.actorRole,
        txSignature: l.txSignature,
        details: l.details,
        slot: l.slot,
        createdAt: l.createdAt.toISOString(),
      })),
      total,
    };
  },

  async create(data: {
    userId?: string;
    action: string;
    actor: string;
    actorRole: string;
    details: string;
    txSignature?: string;
    slot?: number;
  }) {
    return prisma.auditLog.create({ data: data as any });
  },
};
