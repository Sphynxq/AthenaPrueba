// src/controllers/authController.ts

import { Response } from 'express';
import User from '../models/User';
import jwt from 'jsonwebtoken';
import { AuthRequest } from '../middleware/authMiddleware';
import bcrypt from 'bcryptjs'; // <--- Importado y listo para usar

// Función para registrar un nuevo usuario
export const registerUser = async (req: AuthRequest, res: Response) => {
  try {
    // 1. Obtenemos los datos del cuerpo de la petición
    const { name, email, password } = req.body;

    // 2. Verificamos si el correo ya existe
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      // 400 = Bad Request (Solicitud incorrecta)
      return res.status(400).json({ message: 'El correo electrónico ya está en uso' });
    }

    // --- Inicio: Hashear la contraseña con bcrypt ---
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    // --- Fin: Hashear la contraseña con bcrypt ---

    // 3. Creamos el nuevo usuario
    const newUser = new User({
      name,
      email,
      password: hashedPassword, // <--- Se guarda la contraseña hasheada
    });

    // 4. Guardamos el usuario en la base de datos
    await newUser.save();

    // 201 = Created (Creado)
    res.status(201).json({ message: 'Usuario registrado exitosamente', user: newUser });

  } catch (error) {
    // 500 = Internal Server Error
    res.status(500).json({ message: 'Error en el servidor', error });
  }
};

// Función para iniciar sesión
export const loginUser = async (req: AuthRequest, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    // --- Inicio: Comparar contraseña con bcrypt ---
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    // --- Fin: Comparar contraseña con bcrypt ---

    if (!isPasswordCorrect) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    // --- 2. Lógica para crear el Token ---

    // Prepara la "carga" del token (la info que guardará)
    const payload = {
      id: user._id,
      email: user.email,
    };

    // Lee la clave secreta del .env
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET no está definida');
    }

    // Firma el token (que expire en 1 hora)
    const token = jwt.sign(payload, secret, { expiresIn: '1h' });

    // -------------------------------------

    // 3. Envía el token al usuario
    res.status(200).json({
      message: 'Inicio de sesión exitoso',
      token: token, // <-- Envía el token
      user: {
        id: user._id,
        name: user.name,
      }
    });

  } catch (error) {
    console.error('Error en loginUser:', error);
    res.status(500).json({ message: 'Error en el servidor', error });
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  // Gracias al middleware, la info del usuario ya viene en 'req.user'
  // No necesitamos buscar en la BD, el middleware ya lo hizo.
  res.status(200).json(req.user);
};