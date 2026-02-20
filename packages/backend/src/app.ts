import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';

import { authRouter } from './modules/auth/auth.router';
import { usersRouter } from './modules/users/users.router';
import { healthRouter } from './modules/health/health.router';
import { patientsRouter } from './modules/patients/patients.router';
import { doctorsRouter } from './modules/doctors/doctors.router';
import { recordsRouter } from './modules/records/records.router';
import { permissionsRouter } from './modules/permissions/permissions.router';
import { prescriptionsRouter } from './modules/prescriptions/prescriptions.router';
import { appointmentsRouter } from './modules/appointments/appointments.router';
import { auditRouter } from './modules/audit/audit.router';
import { emergencyRouter } from './modules/emergency/emergency.router';
import { aiInsightsRouter } from './modules/ai-insights/ai-insights.router';
import { doctorNotesRouter } from './modules/doctor-notes/doctor-notes.router';
import { adminRouter } from './modules/admin/admin.router';
import { errorHandler } from './middleware/error-handler';
import { notFoundHandler } from './middleware/not-found';
import { rateLimiter } from './middleware/rate-limiter';
import { env } from './config/env';

export const app = express();

// ── Security ─────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  }),
);
app.use(rateLimiter);

// ── Body parsing ─────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(compression());

// ── Logging ──────────────────────────────────────────
if (env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

// ── Routes ───────────────────────────────────────────
const API_PREFIX = '/api/v1';

app.use(`${API_PREFIX}/health`, healthRouter);
app.use(`${API_PREFIX}/auth`, authRouter);
app.use(`${API_PREFIX}/users`, usersRouter);
app.use(`${API_PREFIX}/patients`, patientsRouter);
app.use(`${API_PREFIX}/doctors`, doctorsRouter);
app.use(`${API_PREFIX}/records`, recordsRouter);
app.use(`${API_PREFIX}/permissions`, permissionsRouter);
app.use(`${API_PREFIX}/prescriptions`, prescriptionsRouter);
app.use(`${API_PREFIX}/appointments`, appointmentsRouter);
app.use(`${API_PREFIX}/audit`, auditRouter);
app.use(`${API_PREFIX}/emergency`, emergencyRouter);
app.use(`${API_PREFIX}/ai-insights`, aiInsightsRouter);
app.use(`${API_PREFIX}/doctor-notes`, doctorNotesRouter);
app.use(`${API_PREFIX}/admin`, adminRouter);

// ── Error handling ───────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);
