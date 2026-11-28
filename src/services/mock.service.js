import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import {
  DELIVERY_STATUS,
  MOCK_COLLECTIONS,
  ORDER_PRIORITY,
  ORDER_STATUS,
  USER_ROLES,
} from '../constants/index.js';
import {
  InvalidMockCollectionError,
  InvalidMockQtyError,
} from '../errors/domain.error.js';
import { MockRepository } from '../repositories/mock.repository.js';

const FIRST_NAMES = [
  'Ana', 'Luis', 'Sofía', 'Diego', 'Valeria', 'Mateo',
  'Camila', 'Gabriel', 'Lucía', 'Sebastián', 'Martina', 'Javier',
];

const LAST_NAMES = [
  'Pérez', 'Gómez', 'Quispe', 'Mamani', 'Flores', 'Rojas',
  'Castro', 'Huamán', 'Vargas', 'Mendoza', 'Paredes', 'Salazar',
];

const STREETS = [
  'Av. Ejército 412, Cayma',
  'Calle Santa Catalina 208, Cercado',
  'Av. Dolores 615, José Luis Bustamante y Rivero',
  'Calle Colón 149, Yanahuara',
  'Av. Lambramani 320, Cercado',
];

const SAMPLE_ITEMS = [
  { title: 'Caja reforzada mediana', unitPrice: 12.5 },
  { title: 'Rollo cinta embalaje 48mm', unitPrice: 6.5 },
  { title: 'Pack etiquetas térmicas x500', unitPrice: 24.0 },
  { title: 'Lámina burbuja 10m', unitPrice: 18.0 },
];

const VALID_COLLECTIONS = new Set(Object.values(MOCK_COLLECTIONS));

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function parseStrictQty(rawQty, defaultQty = 5, maxQty = 100) {
  if (rawQty === undefined || rawQty === null || String(rawQty).trim() === '') {
    return defaultQty;
  }

  const str = String(rawQty).trim();
  if (!/^-?\d+$/.test(str)) {
    throw new InvalidMockQtyError(
      `La cantidad "${rawQty}" no es un número entero válido.`
    );
  }

  const parsed = Number.parseInt(str, 10);
  if (parsed <= 0) {
    throw new InvalidMockQtyError(
      `La cantidad (${parsed}) debe ser mayor que cero. No se permiten valores negativos ni cero.`
    );
  }

  if (parsed > maxQty) {
    throw new InvalidMockQtyError(
      `La cantidad (${parsed}) supera el máximo permitido (${maxQty}).`
    );
  }

  return parsed;
}

export class MockService {
  constructor() {
    this.mockRepository = new MockRepository();
  }

  buildUserDoc(index, role = USER_ROLES.USER, plainPassword = null) {
    const firstName = pickRandom(FIRST_NAMES);
    const lastName = pickRandom(LAST_NAMES);
    const suffix = `${Date.now().toString(36)}_${index}_${crypto.randomBytes(2).toString('hex')}`;
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${suffix}@test.com`
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    const doc = {
      firstName,
      lastName,
      email,
      role,
      isActive: true,
    };

    if (plainPassword !== null) {
      doc.password = plainPassword;
    }

    return doc;
  }

  generateUsers(qty = 5) {
    const count = parseStrictQty(qty, 5);
    const rolesPool = [USER_ROLES.USER, USER_ROLES.USER, USER_ROLES.COURIER, USER_ROLES.ADMIN];
    return Array.from({ length: count }, (_, idx) =>
      this.buildUserDoc(idx + 1, pickRandom(rolesPool))
    );
  }

  generateCouriers(qty = 3) {
    const count = parseStrictQty(qty, 3);
    return Array.from({ length: count }, (_, idx) =>
      this.buildUserDoc(idx + 1, USER_ROLES.COURIER)
    );
  }

  generateOrders(qty = 5, availableUsers = []) {
    const count = parseStrictQty(qty, 5);
    const statuses = Object.values(ORDER_STATUS);
    const priorities = Object.values(ORDER_PRIORITY);

    const fallbackUsers = availableUsers.length
      ? availableUsers
      : this.generateUsers(Math.max(count, 3)).map((u, i) => ({
          ...u,
          _id: `mock-user-${i + 1}`,
          role: USER_ROLES.USER,
        }));

    const customers = fallbackUsers.filter((u) => u.role === USER_ROLES.USER);
    const userPool = customers.length ? customers : fallbackUsers;

    return Array.from({ length: count }, (_, idx) => {
      const customer = pickRandom(userPool);
      const itemBase = pickRandom(SAMPLE_ITEMS);
      const quantity = Math.floor(Math.random() * 4) + 1;
      const items = [
        {
          productId: null,
          title: itemBase.title,
          quantity,
          unitPrice: itemBase.unitPrice,
        },
      ];
      const totalAmount = Number((quantity * itemBase.unitPrice).toFixed(2));
      const code = `ORD-${Date.now().toString(36).toUpperCase()}-${idx + 1}`;

      return {
        code,
        userId: customer._id,
        items,
        totalAmount,
        shippingAddress: pickRandom(STREETS),
        status: pickRandom(statuses),
        priority: pickRandom(priorities),
      };
    });
  }

  generateDeliveries(qty = 5, availableOrders = [], availableCouriers = []) {
    const count = parseStrictQty(qty, 5);
    const statuses = Object.values(DELIVERY_STATUS);

    const ordersPool = availableOrders.length
      ? availableOrders
      : this.generateOrders(count).map((o, i) => ({
          ...o,
          _id: `mock-order-${i + 1}`,
        }));

    const couriersPool = availableCouriers.length
      ? availableCouriers.filter((c) => c.role === USER_ROLES.COURIER)
      : this.generateCouriers(Math.max(2, Math.ceil(count / 2))).map((c, i) => ({
          ...c,
          _id: `mock-courier-${i + 1}`,
          role: USER_ROLES.COURIER,
        }));

    return Array.from({ length: count }, (_, idx) => {
      const order = ordersPool[idx % ordersPool.length];
      const status = pickRandom(statuses);
      const shouldAssignCourier = status !== DELIVERY_STATUS.ASSIGNED && couriersPool.length > 0;
      const courier = shouldAssignCourier ? pickRandom(couriersPool) : null;
      const hoursAhead = (idx + 1) * 6;

      return {
        trackingCode: `SHP-${Date.now().toString(36).toUpperCase()}-${idx + 1}`,
        orderId: order._id,
        courierId: courier ? courier._id : null,
        destinationAddress: order.shippingAddress || pickRandom(STREETS),
        status,
        estimatedDeliveryAt: new Date(Date.now() + hoursAhead * 3600 * 1000),
      };
    });
  }

  async seedDatabase({ qty = 10, coleccion = MOCK_COLLECTIONS.USERS } = {}) {
    const count = parseStrictQty(qty, 10);
    const collection = String(coleccion || MOCK_COLLECTIONS.USERS).toLowerCase();

    if (!VALID_COLLECTIONS.has(collection)) {
      throw new InvalidMockCollectionError(
        `Colección inválida "${collection}". Usa: users, orders, deliveries o all.`
      );
    }

    const hashedDefaultPassword = await bcrypt.hash('ShipNow123!', 10);

    if (collection === MOCK_COLLECTIONS.USERS) {
      const rolesPool = [USER_ROLES.USER, USER_ROLES.USER, USER_ROLES.COURIER, USER_ROLES.ADMIN];
      const usersToInsert = Array.from({ length: count }, (_, idx) =>
        this.buildUserDoc(idx + 1, pickRandom(rolesPool), hashedDefaultPassword)
      );
      const inserted = await this.mockRepository.insertUsers(usersToInsert);
      return { insertados: inserted.length, coleccion: 'users' };
    }

    if (collection === MOCK_COLLECTIONS.ORDERS) {
      let customers = await this.mockRepository.getActiveCustomers(count);
      if (!customers.length) {
        const seedUsers = Array.from({ length: 3 }, (_, idx) =>
          this.buildUserDoc(idx + 1, USER_ROLES.USER, hashedDefaultPassword)
        );
        customers = await this.mockRepository.insertUsers(seedUsers);
      }
      const ordersToInsert = this.generateOrders(count, customers);
      const inserted = await this.mockRepository.insertOrders(ordersToInsert);
      return { insertados: inserted.length, coleccion: 'orders' };
    }

    if (collection === MOCK_COLLECTIONS.DELIVERIES) {
      let orders = await this.mockRepository.getRecentOrders(count);
      let customers = await this.mockRepository.getActiveCustomers(5);
      let couriers = await this.mockRepository.getActiveCouriers(5);

      if (!customers.length) {
        customers = await this.mockRepository.insertUsers(
          Array.from({ length: 3 }, (_, idx) =>
            this.buildUserDoc(idx + 1, USER_ROLES.USER, hashedDefaultPassword)
          )
        );
      }
      if (!couriers.length) {
        couriers = await this.mockRepository.insertUsers(
          Array.from({ length: 2 }, (_, idx) =>
            this.buildUserDoc(idx + 1, USER_ROLES.COURIER, hashedDefaultPassword)
          )
        );
      }
      if (!orders.length) {
        orders = await this.mockRepository.insertOrders(this.generateOrders(count, customers));
      }

      const deliveriesToInsert = this.generateDeliveries(count, orders, couriers);
      const inserted = await this.mockRepository.insertDeliveries(deliveriesToInsert);
      return { insertados: inserted.length, coleccion: 'deliveries' };
    }

    const usersBatch = [
      ...Array.from({ length: Math.max(2, Math.ceil(count * 0.6)) }, (_, idx) =>
        this.buildUserDoc(idx + 1, USER_ROLES.USER, hashedDefaultPassword)
      ),
      ...Array.from({ length: Math.max(2, Math.ceil(count * 0.4)) }, (_, idx) =>
        this.buildUserDoc(idx + 1, USER_ROLES.COURIER, hashedDefaultPassword)
      ),
    ];
    const insertedUsers = await this.mockRepository.insertUsers(usersBatch);
    const customers = insertedUsers.filter((u) => u.role === USER_ROLES.USER);
    const couriers = insertedUsers.filter((u) => u.role === USER_ROLES.COURIER);

    const insertedOrders = await this.mockRepository.insertOrders(
      this.generateOrders(count, customers)
    );
    const insertedDeliveries = await this.mockRepository.insertDeliveries(
      this.generateDeliveries(count, insertedOrders, couriers)
    );

    const totalInserted =
      insertedUsers.length + insertedOrders.length + insertedDeliveries.length;

    return {
      insertados: totalInserted,
      coleccion: 'all',
      detalle: {
        users: insertedUsers.length,
        orders: insertedOrders.length,
        deliveries: insertedDeliveries.length,
      },
    };
  }
}