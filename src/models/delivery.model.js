import mongoose from 'mongoose';
import { DELIVERY_STATUS } from '../constants/index.js';

const deliverySchema = new mongoose.Schema(
  {
    trackingCode: { type: String, required: true, unique: true, trim: true },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    courierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    destinationAddress: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: Object.values(DELIVERY_STATUS),
      default: DELIVERY_STATUS.ASSIGNED,
    },
    estimatedDeliveryAt: { type: Date, required: true },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const DeliveryModel = mongoose.model('Delivery', deliverySchema);