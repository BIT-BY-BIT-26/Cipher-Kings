import { prisma } from '../../database/prisma';

export const adminService = {
  async getDashboardStats() {
    const [totalUsers, totalPatients, totalDoctors, totalRecords, totalAppointments, totalPrescriptions] =
      await prisma.$transaction([
        prisma.user.count(),
        prisma.patient.count(),
        prisma.doctor.count(),
        prisma.medicalRecord.count(),
        prisma.appointment.count(),
        prisma.prescription.count(),
      ]);
    return { totalUsers, totalPatients, totalDoctors, totalRecords, totalAppointments, totalPrescriptions };
  },
};
