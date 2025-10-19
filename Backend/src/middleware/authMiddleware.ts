// src/middleware/authMiddleware.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';

// Extendemos la interfaz de Request para poder añadir 'req.user'
export interface AuthRequest extends Request {
  user?: any;
}

export const authMiddleware = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No hay token, autorización denegada' });
    }

    // Verifica el token
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET no definida');
    }

    const decoded = jwt.verify(token, secret) as { id: string };

    // Busca al usuario en la BD y lo añade a la 'request'
    // .select('-password') quita la contraseña de la información del usuario
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'Usuario no encontrado' });
    }

    req.user = user;
    next(); // Pasa al siguiente controlador (a la ruta /me)

  } catch (error) {
    res.status(401).json({ message: 'Token no es válido' });
  }
};