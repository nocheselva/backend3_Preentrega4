import { ProductModel } from '../models/product.model.js';
import { PRODUCT_STATUS } from '../constants/index.js';

export class ProductRepository {
  async getAll(filter = {}) {
    const query = {
      status: { $ne: PRODUCT_STATUS.DISCONTINUED },
      ...filter,
    };
    return await ProductModel.find(query).sort({ createdAt: -1 }).lean();
  }

  async getById(id) {
    return await ProductModel.findOne({
      _id: id,
      status: { $ne: PRODUCT_STATUS.DISCONTINUED },
    }).lean();
  }

  async getByCode(code) {
    return await ProductModel.findOne({ code }).lean();
  }

  async create(productData) {
    const created = await ProductModel.create(productData);
    return created.toObject();
  }

  async update(id, updateData) {
    return await ProductModel.findByIdAndUpdate(id, updateData, {
      returnDocument: 'after',
      runValidators: true,
    }).lean();
  }

  async softDelete(id) {
    return await ProductModel.findByIdAndUpdate(
      id,
      { status: PRODUCT_STATUS.DISCONTINUED },
      { returnDocument: 'after' }
    ).lean();
  }
}