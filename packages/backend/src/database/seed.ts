import 'dotenv/config';
import { prisma } from '../database/prisma';
import bcrypt from 'bcryptjs';
import { AUTH } from '@cipher-kings/shared';

async function seed() {
  console.log('🌱 Seeding database...');

  // Clean up in correct order (respecting foreign keys)
  await prisma.medication.deleteMany();
  await prisma.recordVersion.deleteMany();
  await prisma.doctorNote.deleteMany();
  await prisma.aIInsight.deleteMany();
  await prisma.emergencyAccess.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.accessRequest.deleteMany();
  await prisma.medicalRecord.deleteMany();
  await prisma.doctorPatient.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.user.deleteMany();

  const hash = await bcrypt.hash('Password123!', AUTH.BCRYPT_SALT_ROUNDS);

  // ── Admin ────────────────────────────────────────────
  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@medichain.dev',
      passwordHash: hash,
      role: 'ADMIN',
      emailVerified: true,
    },
  });

  // ── Patient ──────────────────────────────────────────
  const patientUser = await prisma.user.create({
    data: {
      name: 'Alice Johnson',
      email: 'patient@medichain.dev',
      passwordHash: hash,
      role: 'PATIENT',
      emailVerified: true,
      walletAddress: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
    },
  });

  const patient = await prisma.patient.create({
    data: {
      userId: patientUser.id,
      dateOfBirth: new Date('1995-06-15'),
      bloodGroup: 'O+',
      allergies: ['Penicillin', 'Pollen'],
    },
  });

  // ── Doctor ───────────────────────────────────────────
  const doctorUser = await prisma.user.create({
    data: {
      name: 'Dr. Sarah Chen',
      email: 'doctor@medichain.dev',
      passwordHash: hash,
      role: 'DOCTOR',
      emailVerified: true,
      walletAddress: '9xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgBsV',
    },
  });

  const doctor = await prisma.doctor.create({
    data: {
      userId: doctorUser.id,
      specialization: 'Internal Medicine',
      licenseNo: 'MD-2024-001',
    },
  });

  // ── Doctor–Patient relationship ──────────────────────
  await prisma.doctorPatient.create({
    data: {
      doctorId: doctor.id,
      patientId: patient.id,
      primaryCondition: 'Routine Checkup',
      consentStatus: 'ACTIVE',
      consentExpiry: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      consentScopes: ['read', 'write'],
      urgencyFlag: 'ROUTINE',
    },
  });

  // ── Medical Record ───────────────────────────────────
  const record = await prisma.medicalRecord.create({
    data: {
      patientId: patient.id,
      type: 'LAB_REPORT',
      title: 'Complete Blood Count',
      date: new Date('2026-01-10'),
      author: 'Dr. Sarah Chen',
      authorRole: 'DOCTOR',
      verificationStatus: 'VERIFIED',
      ipfsCid: 'QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco',
      txSignature: '5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d4jE6LGehD5dEoVhtSiSoW',
      slot: 123456789,
      sha256Hash: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
      tags: ['blood-work', 'routine'],
      encrypted: false,
      versions: {
        create: {
          version: 1,
          date: new Date('2026-01-10'),
          txSignature: '5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d4jE6LGehD5dEoVhtSiSoW',
          ipfsCid: 'QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco',
          label: 'Initial upload',
        },
      },
    },
  });

  // ── Prescription ─────────────────────────────────────
  await prisma.prescription.create({
    data: {
      doctorId: doctor.id,
      patientId: patient.id,
      date: new Date('2026-01-12'),
      diagnosis: 'Mild Iron Deficiency',
      status: 'ACTIVE',
      medications: {
        create: [
          {
            name: 'Ferrous Sulfate',
            dosage: '325mg',
            frequency: 'Once daily',
            duration: '3 months',
            sideEffects: ['Nausea', 'Constipation'],
          },
          {
            name: 'Vitamin C',
            dosage: '500mg',
            frequency: 'Once daily',
            duration: '3 months',
            sideEffects: [],
          },
        ],
      },
    },
  });

  // ── Appointment ──────────────────────────────────────
  await prisma.appointment.create({
    data: {
      patientId: patient.id,
      doctorId: doctor.id,
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      time: '10:00 AM',
      status: 'APPROVED',
      visitType: 'IN_PERSON',
    },
  });

  // ── Audit Log ────────────────────────────────────────
  await prisma.auditLog.create({
    data: {
      userId: doctorUser.id,
      action: 'RECORD_CREATED',
      actor: 'Dr. Sarah Chen',
      actorRole: 'DOCTOR',
      details: `Created medical record ${record.id} for patient ${patient.id}`,
    },
  });

  // ── AI Insight ───────────────────────────────────────
  await prisma.aIInsight.create({
    data: {
      patientId: patient.id,
      title: 'Iron Deficiency Risk Assessment',
      summary:
        'Based on recent lab results, mild iron deficiency detected. Recommend dietary changes and supplementation.',
      confidence: 0.87,
      modelVersion: 'medichain-v1.0',
      topFeatures: ['hemoglobin', 'ferritin', 'transferrin-saturation'],
      shortExplain: 'Low ferritin and hemoglobin indicate mild iron deficiency.',
      detailedExplain:
        'Analysis of CBC results shows hemoglobin at 11.2 g/dL (below normal range of 12-16 g/dL) and ferritin at 10 ng/mL (below normal range of 20-200 ng/mL). Transferrin saturation is 14%, below the 20% threshold. These markers collectively indicate mild iron deficiency anemia.',
    },
  });

  // ── Doctor Note ──────────────────────────────────────
  await prisma.doctorNote.create({
    data: {
      doctorId: doctor.id,
      patientId: patient.id,
      type: 'VISIT_NOTE',
      title: 'Initial Consultation',
      date: new Date('2026-01-10'),
      status: 'PUBLISHED',
      content:
        'Patient presents with fatigue and pallor. Lab results indicate mild iron deficiency. Prescribed supplementation and scheduled follow-up in 3 months.',
      txSignature: '4eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d4jE6LGehD5dEoVhtSiSoX',
      ipfsCid: 'QmYoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6ucq',
    },
  });

  console.log(`✅ Seeded successfully:`);
  console.log(`   Admin:   ${admin.email}`);
  console.log(`   Patient: ${patientUser.email} (${patient.id})`);
  console.log(`   Doctor:  ${doctorUser.email} (${doctor.id})`);
  console.log(`   Password for all: Password123!`);
  await prisma.$disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
