import { Router, Response } from 'express'; // <-- 1. IMPORTA RESPONSE
import { body } from 'express-validator';
import { authMiddleware, AuthRequest } from '../middleware/authMiddleware'; // <-- 2. IMPORTA AUTHREQUEST
import { handleValidationErrors } from '../middleware/validationMiddleware';
import ServicePlan from '../models/ServicePlan';

const router = Router();

// ... (planRules se queda igual)
const planRules = [
  body('plan_name', 'El nombre del plan es requerido').notEmpty(),
  body('price', 'El precio debe ser un número').isNumeric(),
  body('type', 'El tipo debe ser "internet" o "tv"').isIn(['internet', 'tv']),
];

// POST /api/plans
router.post(
  '/',
  authMiddleware,
  planRules,
  handleValidationErrors,
  async (req: AuthRequest, res: Response) => { // <-- 3. AÑADE LOS TIPOS AQUÍ
    try {
      const { plan_name, price, type } = req.body;
      const newPlan = new ServicePlan({ plan_name, price, type });
      await newPlan.save();
      res.status(201).json(newPlan);
    } catch (error) {
      res.status(500).json({ message: 'Error en el servidor', error });
    }
  }
);

// GET /api/plans
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => { // <-- 4. AÑADE LOS TIPOS AQUÍ
  try {
    const plans = await ServicePlan.find();
    res.status(200).json(plans);
  } catch (error) {
    res.status(500).json({ message: 'Error en el servidor', error });
  }
});

export default router;