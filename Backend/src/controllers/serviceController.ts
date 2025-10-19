import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import Service from '../models/Service';
import Contract from '../models/Contract'; // Necesitamos el modelo de Contrato para verificar
import ServicePlan from '../models/ServicePlan';

// Función para CREAR un nuevo servicio asociado a un contrato
export const createContract = async (req: AuthRequest, res: Response) => {
  try {
    // 1. Obtenemos los datos (ahora incluye el array de IDs)
    const { contract_number, start_date, status, servicePlanIds } = req.body;
    const userId = req.user.id;

    // ... (verificación de 'contract_number' existente)

    // 2. Creamos el Contrato
    const newContract = new Contract({
      user_id: userId,
      contract_number,
      start_date,
      status,
    });
    await newContract.save();

    // 3. Buscamos los planes en el catálogo
    const plans = await ServicePlan.find({ '_id': { $in: servicePlanIds } });

    // 4. Creamos los "Servicios" (recibos) para este contrato
    const servicesToCreate = plans.map(plan => ({
      contract_id: newContract._id, // <-- Vincula al nuevo contrato
      plan_name: plan.plan_name,   // <-- Copia los datos
      price: plan.price,
      type: plan.type
    }));

    if (servicesToCreate.length > 0) {
      await Service.insertMany(servicesToCreate);
    }

    // 5. Respondemos (opcional: popular el contrato antes de enviarlo)
    const finalContract = await Contract.findById(newContract._id).populate('services');
    res.status(201).json(finalContract);

  } catch (error) {
    res.status(500).json({ message: 'Error en el servidor', error });
  }
};