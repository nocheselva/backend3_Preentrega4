import { ProductRepository } from '../repositories/product.repository.js';
import { PRODUCT_STATUS } from '../constants/index.js';

export class ProductService {
  constructor() {
    this.productRepository = new ProductRepository();
  }

  async getAllProducts({ onlyAvailable = false } = {}) {
    const filter = onlyAvailable
      ? { status: PRODUCT_STATUS.AVAILABLE, stock: { $gt: 0 } }
      : {};
    return await this.productRepository.getAll(filter);
  }

  async getProductById(id) {
    const product = await this.productRepository.getById(id);
    if (!product) {
      const error = new Error('Producto no encontrado.');
      error.statusCode = 404;
      throw error;
    }
    return product;
  }

  async createProduct(data) {
    const existingProduct = await this.productRepository.getByCode(data.code);
    if (existingProduct) {
      const error = new Error(`El código de producto '${data.code}' ya existe.`);
      error.statusCode = 400;
      throw error;
    }

    const status =
      data.stock > 0 ? PRODUCT_STATUS.AVAILABLE : PRODUCT_STATUS.OUT_OF_STOCK;

    return await this.productRepository.create({
      ...data,
      status,
    });
  }

  async updateProduct(id, updateData) {
    await this.getProductById(id);

    if (updateData.stock !== undefined) {
      if (updateData.stock < 0) {
        const error = new Error('El stock no puede ser negativo.');
        error.statusCode = 400;
        throw error;
      }
      updateData.status =
        updateData.stock > 0 ? PRODUCT_STATUS.AVAILABLE : PRODUCT_STATUS.OUT_OF_STOCK;
    }

    return await this.productRepository.update(id, updateData);
  }

  async deleteProduct(id) {
    await this.getProductById(id);
    return await this.productRepository.softDelete(id);
  }
}