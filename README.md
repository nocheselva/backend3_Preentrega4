# ShipNow API — Pre-entrega Módulo 3 (Manejo Profesional de Errores)

API desarrollada en Node.js y Express con arquitectura por capas (`routes`, `controllers`, `services`, `repositories`, `models`, `constants`, `middlewares`, `errors` y `config`) y persistencia en MongoDB Atlas mediante Mongoose.

## Requisitos y configuración

1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Crea tu archivo `.env` a partir de `.env.example` (nunca subas `.env` al repositorio):
   ```env
   PORT=8080
   MONGODB_URI=tu_cadena_de_conexion_a_mongodb_atlas
   NODE_ENV=development
   ```
3. Inicia el servidor en modo desarrollo:
   ```bash
   npm run dev
   ```

---

## Arquitectura por capas y manejo centralizado de errores

- **Diccionario de errores (`src/errors/error.dictionary.js`):** centraliza códigos de error, estados HTTP, tipos y mensajes por defecto (`NOT_FOUND`, `USER_NOT_FOUND`, `ORDER_NOT_FOUND`, `DELIVERY_NOT_FOUND`, `VALIDATION_ERROR`, `INVALID_MOCK_QTY`, `INVALID_MOCK_COLLECTION`, `INVALID_STATE`, `CONFLICT`, `DATABASE_ERROR` e `INTERNAL_ERROR`).
- **Errores de dominio (`src/errors/domain.error.js`):** clases personalizadas que extienden de `AppError` (`NotFoundError`, `UserNotFoundError`, `OrderNotFoundError`, `DeliveryNotFoundError`, `ValidationError`, `InvalidMockQtyError`, `InvalidMockCollectionError`, `InvalidStateError`, `ConflictError` y `DatabaseError`).
- **Middleware global y `asyncHandler` (`src/middlewares/error.middleware.js`, `src/middlewares/async.handler.js`):** los servicios lanzan errores de dominio o encapsulan errores de base de datos, y el middleware global transforma cualquier error (incluidos errores de Mongoose como `CastError`, `ValidationError` o duplicados `11000`) en una respuesta HTTP uniforme.
- **Módulo de Mocking y Seed (`src/routes/mock.routes.js`, `src/controllers/mock.controller.js`, `src/services/mock.service.js`, `src/repositories/mock.repository.js`):** genera datos simulados en memoria (`GET /api/mocks/users`, `couriers`, `orders`, `deliveries`) y carga datos en MongoDB (`POST /api/mocks/seed`), validando estrictamente `qty` y `coleccion`.

---

## Estructura uniforme de respuesta de error

Todos los errores devuelven el mismo formato JSON:

```json
{
  "ok": false,
  "error": {
    "code": "INVALID_MOCK_QTY",
    "type": "VALIDATION_ERROR",
    "message": "La cantidad (-3) debe ser mayor que cero. No se permiten valores negativos ni cero.",
    "details": null
  }
}
```

---

## Cómo probar casos inválidos (mocks y seed)

- **Cantidad negativa o cero:**
  ```bash
  curl -i "http://localhost:8080/api/mocks/users?qty=-3"
  ```
  Espera HTTP `400` con `"code": "INVALID_MOCK_QTY"`.

- **Cantidad no numérica:**
  ```bash
  curl -i "http://localhost:8080/api/mocks/orders?qty=abc"
  ```
  Espera HTTP `400` con `"code": "INVALID_MOCK_QTY"`.

- **Cantidad superior al límite permitido:**
  ```bash
  curl -i -X POST "http://localhost:8080/api/mocks/seed?qty=500"
  ```
  Espera HTTP `400` con `"code": "INVALID_MOCK_QTY"`.

- **Colección inexistente en `seed`:**
  ```bash
  curl -i -X POST "http://localhost:8080/api/mocks/seed?coleccion=invalidas&qty=5"
  ```
  Espera HTTP `400` con `"code": "INVALID_MOCK_COLLECTION"`.