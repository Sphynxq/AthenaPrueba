import { Router } from 'express';
import { body } from 'express-validator';
import { getContracts, createContract } from '../controllers/contractController';
import { authMiddleware } from '../middleware/authMiddleware';
import { handleValidationErrors } from '../middleware/validationMiddleware';

const router = Router();

router.use(authMiddleware);

// --- Reglas de Validación para Contrato ---
const contractRules = [
  body('contract_number', 'El número de contrato es requerido').notEmpty(),
  body('start_date', 'La fecha de inicio debe ser una fecha válida').isISO8601().toDate(),
  // Nueva regla: Acepta un array de MongoIDs
  body('servicePlanIds', 'Debe ser un array de IDs de planes').isArray(),
  body('servicePlanIds.*', 'Debe ser un MongoID válido').isMongoId()
];

router.get('/', getContracts);
router.post('/', contractRules, handleValidationErrors, createContract);

export default router;