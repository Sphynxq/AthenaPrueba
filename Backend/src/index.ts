import express, { Express, Request, Response } from 'express';
import servicePlanRoutes from './routes/servicePlanRoutes'
import 'dotenv/config';
import connectDB from './config/database';
import authRoutes from './routes/authRoutes';
import contractRoutes from './routes/contractRoutes';
import serviceRoutes from './routes/serviceRoutes';
import cors from 'cors';

const app: Express = express();
const PORT = process.env.PORT || 8000;

// Función para iniciar el servidor
const startServer = async () => {
  try {
    await connectDB();

    // Middlewares
    app.use(express.json());

    // Configuración de CORS Específica
    // Solo permite peticiones desde el frontend de Next.js
    const corsOptions = {
      origin: 'http://localhost:3000'
    };
    app.use(cors(corsOptions));

    // Rutas
    app.get('/', (req: Request, res: Response) => { // Ruta de prueba
      res.send('¡API de TelecomPlus funcionando!');
    });

    app.use('/api/auth', authRoutes);
    app.use('/api/contracts', contractRoutes);
    app.use('/api/services', serviceRoutes);
    app.use('/api/plans', servicePlanRoutes);
    // Inicia el servidor
    app.listen(PORT, () => {
      console.log(`[server]: Servidor corriendo en http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error('[Error]: No se pudo iniciar el servidor.', error);
  }
};

startServer();