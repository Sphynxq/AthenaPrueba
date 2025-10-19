import { Router } from 'express';
import { body } from 'express-validator'; // Importamos 'body' para validar
import { registerUser, loginUser, getMe } from '../controllers/authController';
import { authMiddleware } from '../middleware/authMiddleware';
import { handleValidationErrors } from '../middleware/validationMiddleware'; // Importamos el manejador

const router = Router();

// --- Reglas de Validación para Registro ---
const registerRules = [
  body('name', 'El nombre es requerido').notEmpty(),
  body('email', 'Por favor, incluye un email válido').isEmail(),
  body('password', 'La contraseña debe tener 6 o más caracteres').isLength({ min: 6 })
];

// --- Reglas de Validación para Login ---
const loginRules = [
  body('email', 'Por favor, incluye un email válido').isEmail().normalizeEmail(),
  body('password', 'La contraseña es requerida').notEmpty().trim()
];

// Al array de middlewares, le añadimos las reglas Y el manejador
router.post('/register', registerRules, handleValidationErrors, registerUser);
router.post('/login', loginRules, handleValidationErrors, loginUser);

// /me no necesita validación de body
router.get('/me', authMiddleware, getMe);

export default router;