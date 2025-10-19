import { Schema, model } from 'mongoose';

const ServicePlanSchema = new Schema({
  plan_name: { type: String, required: true, unique: true },
  price: { type: Number, required: true },
  type: { type: String, enum: ['internet', 'tv'], required: true },
}, { timestamps: true });

export default model('ServicePlan', ServicePlanSchema);