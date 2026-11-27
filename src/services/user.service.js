import bcrypt from 'bcrypt';
import { UserRepository } from '../repositories/user.repository.js';
import { USER_ROLES } from '../constants/index.js';

export class UserService {
  constructor() {
    this.userRepository = new UserRepository();
  }

  async getAllUsers() {
    return await this.userRepository.getAll();
  }

  async getUserById(id) {
    const user = await this.userRepository.getById(id);
    if (!user) {
      const error = new Error('Usuario no encontrado.');
      error.statusCode = 404;
      throw error;
    }
    return user;
  }

  async createUser(data) {
    const normalizedEmail = data.email?.toLowerCase().trim();
    const existingUser = await this.userRepository.getByEmail(normalizedEmail);
    if (existingUser) {
      const error = new Error('El correo electrónico ya está registrado.');
      error.statusCode = 400;
      throw error;
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const role = Object.values(USER_ROLES).includes(data.role)
      ? data.role
      : USER_ROLES.USER;

    return await this.userRepository.create({
      ...data,
      email: normalizedEmail,
      password: hashedPassword,
      role,
    });
  }

  async updateUser(id, updateData) {
    await this.getUserById(id);

    const dataToUpdate = { ...updateData };
    if (dataToUpdate.email) {
      dataToUpdate.email = dataToUpdate.email.toLowerCase().trim();
    }
    if (dataToUpdate.password) {
      dataToUpdate.password = await bcrypt.hash(dataToUpdate.password, 10);
    }

    return await this.userRepository.update(id, dataToUpdate);
  }

  async deleteUser(id) {
    await this.getUserById(id);
    return await this.userRepository.deactivate(id);
  }
}