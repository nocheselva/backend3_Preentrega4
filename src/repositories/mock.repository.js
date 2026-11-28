import { UserModel } from '../models/user.model.js';
import { OrderModel } from '../models/order.model.js';
import { DeliveryModel } from '../models/delivery.model.js';
import { USER_ROLES } from '../constants/index.js';

export class MockRepository {
 async insertUsers(users) {
    if (!users.length) return [];
    try {
      const inserted = await UserModel.insertMany(users, { ordered: false });
      return inserted.map((doc) => {
        const obj = doc.toObject();
        delete obj.password;
        return obj;
      });
    } catch (error) {
      throw new DatabaseError('Error al insertar usuarios de prueba en MongoDB.', {
        reason: error.message,
      });
    }
  }

  async insertOrders(orders) {
    if (!orders.length) return [];
    const inserted = await OrderModel.insertMany(orders, { ordered: false });
    return inserted.map((doc) => doc.toObject());
  }

  async insertDeliveries(deliveries) {
    if (!deliveries.length) return [];
    const inserted = await DeliveryModel.insertMany(deliveries, { ordered: false });
    return inserted.map((doc) => doc.toObject());
  }

  async getActiveCustomers(limit = 20) {
    return await UserModel.find({ isActive: true, role: USER_ROLES.USER })
      .select('-password')
      .limit(limit)
      .lean();
  }

  async getActiveCouriers(limit = 20) {
    return await UserModel.find({ isActive: true, role: USER_ROLES.COURIER })
      .select('-password')
      .limit(limit)
      .lean();
  }

  async getRecentOrders(limit = 20) {
    return await OrderModel.find().sort({ createdAt: -1 }).limit(limit).lean();
  }
}