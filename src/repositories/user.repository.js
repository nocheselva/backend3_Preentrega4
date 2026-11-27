import { UserModel } from '../models/user.model.js';

export class UserRepository {
  async getAll() {
    return await UserModel.find({ isActive: true })
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();
  }

  async getById(id) {
    return await UserModel.findOne({ _id: id, isActive: true })
      .select('-password')
      .lean();
  }

  async getByEmail(email) {
    return await UserModel.findOne({ email }).lean();
  }

  async create(userData) {
    const created = await UserModel.create(userData);
    const userObj = created.toObject();
    delete userObj.password;
    return userObj;
  }

  async update(id, updateData) {
    return await UserModel.findByIdAndUpdate(id, updateData, {
      returnDocument: 'after',
      runValidators: true,
    })
      .select('-password')
      .lean();
  }

  async deactivate(id) {
    return await UserModel.findByIdAndUpdate(
      id,
      { isActive: false },
      { returnDocument: 'after' }
    )
      .select('-password')
      .lean();
  }
}