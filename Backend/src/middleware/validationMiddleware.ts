import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';

export const handleValidationErrors = (req: Request, res: Response, next: NextFunction) => {
  // validationResult(req) extrae los errores de la petición
  const errors = validationResult(req);
  
  // Si el array de errores no está vacío, responde con un error 400
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  // Si no hay errores, pasa al siguiente middleware (el controlador)
  next();
};