// src/controllers/contractController.ts

import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware'; // Importamos nuestra Request autenticada
import Contract from '../models/Contract'; // Importamos el modelo de Contrato
import Service from '../models/Service'; // Importamos el modelo Service
import ServicePlan from '../models/ServicePlan'; // Importamos el modelo ServicePlan

// Función para OBTENER todos los contratos de un usuario
export const getContracts = async (req: AuthRequest, res: Response) => {
  try {
    // 1. Obtenemos el ID del usuario del token
    const userId = req.user.id;

    // 2. Buscamos en la base de datos TODOS los contratos
    // --- CAMBIO AQUÍ ---
    // Añadimos .populate('services') para que rellene el array de servicios
    const contracts = await Contract.find({ user_id: userId }).populate('services');

    // 3. Si no hay contratos, devolvemos un array vacío
    // (Este chequeo es redundante, find() devuelve [] si no encuentra, pero lo dejamos)
    if (!contracts) {
      return res.status(200).json([]);
    }

    // 4. Devolvemos los contratos encontrados
    res.status(200).json(contracts);

  } catch (error) {
    console.error('Error detallado en getContracts:', error);
    res.status(500).json({ message: 'Error en el servidor', error });
  }
};

// --- ESTA FUNCIÓN ESTÁ COMPLETAMENTE ACTUALIZADA ---
// Función para CREAR un nuevo contrato
export const createContract = async (req: AuthRequest, res: Response) => {
  try {
    // 1. Obtenemos los datos (ahora incluye el array de IDs de planes)
    const { contract_number, start_date, status, servicePlanIds } = req.body;
    const userId = req.user.id;
 
    // 2. (Opcional pero recomendado) Verificar si el número de contrato ya existe
    // La validación de 'notEmpty' ya la hace express-validator
    const existingContract = await Contract.findOne({ contract_number });
    if (existingContract) {
      return res.status(400).json({ message: 'El número de contrato ya existe' });
    }
 
    // 3. Creamos la nueva instancia del contrato
    const newContract = new Contract({
      user_id: userId,
      contract_number,
      start_date,
      status, // Si no se provee, usará el 'default' del modelo
    });
 
    // 4. Guardamos en la base de datos (para obtener el _id)
    await newContract.save();

    // 5. Si se enviaron IDs de planes, los buscamos y creamos los "Servicios" (recibos)
    if (servicePlanIds && servicePlanIds.length > 0) {
      // Buscamos los planes en el catálogo
      const plans = await ServicePlan.find({ '_id': { $in: servicePlanIds } });

      // Preparamos los documentos de Servicio para insertar
      const servicesToCreate = plans.map(plan => ({
        contract_id: newContract._id, // Vincula al contrato recién creado
        plan_name: plan.plan_name,   // Copia los datos del catálogo
        price: plan.price,
        type: plan.type
      }));

      // Insertamos todos los servicios en la base de datos
      if (servicesToCreate.length > 0) {
        const createdServices = await Service.insertMany(servicesToCreate);
        
        // Actualizamos el contrato con los IDs de los servicios creados
        await Contract.findByIdAndUpdate(
          newContract._id,
          { $push: { services: { $each: createdServices.map(service => service._id) } } }
        );
      }
    }
 
    // 6. Respondemos con el contrato final, populado con sus nuevos servicios
    const finalContract = await Contract.findById(newContract._id).populate('services');
    res.status(201).json(finalContract);
 
  } catch (error) {
    console.error('Error detallado en getContracts:', error); 
    res.status(500).json({ message: 'Error en el servidor', error });
  }
};