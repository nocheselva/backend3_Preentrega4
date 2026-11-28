import { MockService } from '../services/mock.service.js';
import { asyncHandler } from '../middlewares/async.handler.js';

export class MockController {
  constructor() {
    this.mockService = new MockService();
  }

  getUsers = asyncHandler(async (req, res) => {
    const data = this.mockService.generateUsers(req.query.qty);
    return res.status(200).json({ ok: true, data });
  });

  getCouriers = asyncHandler(async (req, res) => {
    const data = this.mockService.generateCouriers(req.query.qty);
    return res.status(200).json({ ok: true, data });
  });

  getOrders = asyncHandler(async (req, res) => {
    const data = this.mockService.generateOrders(req.query.qty);
    return res.status(200).json({ ok: true, data });
  });

  getDeliveries = asyncHandler(async (req, res) => {
    const data = this.mockService.generateDeliveries(req.query.qty);
    return res.status(200).json({ ok: true, data });
  });

  seed = asyncHandler(async (req, res) => {
    const result = await this.mockService.seedDatabase({
      qty: req.query.qty,
      coleccion: req.query.coleccion ?? req.body?.coleccion,
    });
    return res.status(201).json({ ok: true, ...result });
  });
}