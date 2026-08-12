import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import userRoutes from '../modules/users/user.routes';
import doctorRoutes from '../modules/doctors/doctor.routes';
import appointmentRoutes from '../modules/appointments/appointment.routes';
import departmentRoutes from '../modules/departments/department.routes';
import patientRoutes from '../modules/patients/patient.routes';
import auditRoutes from '../modules/audit/audit.routes';
import { swaggerSpecHandler } from '../docs/swagger';
import { logger } from '../config/logger';

const router = Router();

// Healthcheck
router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    service: 'Express Backend API',
  });
});

// Logs endpoint
router.get('/logs', (_req, res) => {
  res.json({
    logs: logger.getLogs(),
  });
});


// Swagger JSON Spec
router.get('/docs/swagger.json', swaggerSpecHandler);

// Feature Module Routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/doctors', doctorRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/departments', departmentRoutes);
router.use('/patients', patientRoutes);
router.use('/audit', auditRoutes);

export default router;
