import { MockService } from '../services/mock.service.js';

export class MockController {
  constructor() {
    this.mockService = new MockService();
  }

  getUsers = (req, res) => {
    const data = this.mockService.generateUsers(req.query.qty);
    return res.status(200).json(data);
  };

  getCouriers = (req, res) => {
    const data = this.mockService.generateCouriers(req.query.qty);
    return res.status(200).json(data);
  };

  getOrders = (req, res) => {
    const data = this.mockService.generateOrders(req.query.qty);
    return res.status(200).json(data);
  };

  getDeliveries = (req, res) => {
    const data = this.mockService.generateDeliveries(req.query.qty);
    return res.status(200).json(data);
  };

  seed = async (req, res) => {
    try {
      const result = await this.mockService.seedDatabase({
        qty: req.query.qty,
        coleccion: req.query.coleccion || req.body?.coleccion,
      });
      return res.status(201).json(result);
    } catch (error) {
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  };
}