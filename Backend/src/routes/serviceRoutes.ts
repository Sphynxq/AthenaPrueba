import { Router } from 'express';
import { body } from 'express-validator';
import { createContract } from '../controllers/serviceController';
import { authMiddleware } from '../middleware/authMiddleware';
import { handleValidationErrors } from '../middleware/validationMiddleware';

const router = Router();

router.use(authMiddleware);

// --- Reglas de Validación para Servicio ---
const serviceRules = [
  body('contract_id', 'El ID del contrato es requerido').isMongoId(),
  body('servicePlanId', 'El ID del plan es requerido').isMongoId()
];

router.post('/', serviceRules, handleValidationErrors, createContract);

export default router;