import { prisma } from '../../database/prisma';
import type { UpdateUserRequest } from '@cipher-kings/shared';
import { HTTP_STATUS } from '@cipher-kings/shared';
import { AppError } from '../../middleware/error-handler';

export const usersService = {
  async findById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        emailVerified: true,
        createdAt: true,
      },
    });
    if (user === null) throw new AppError(HTTP_STATUS.NOT_FOUND, 'User not found');
    return user;
  },

  async findAll(page: number, limit: number) {
    const [users, total] = await prisma.$transaction([
      prisma.user.findMany({
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatarUrl: true,
          emailVerified: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count(),
    ]);
    return { users, total };
  },

  async update(id: string, data: UpdateUserRequest) {
    return prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  },

  async delete(id: string) {
    await prisma.user.delete({ where: { id } });
  },
};
