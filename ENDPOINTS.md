# Super-Nova API Endpoints

This project is split into 4 microservices:

- Auth: `/api/auth`
- Product: `/api/product`
- Cart: `/api/cart`
- Order: `/api/order`

Most protected routes expect a JWT cookie named `token`.

## Common response shape

Success:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Error message"
}
```

---

## Auth Service (`/api/auth`)

### `POST /api/auth/register`
- Auth: No
- Body:
```json
{
  "username": "john123",
  "email": "john@example.com",
  "password": "secret123",
  "fullname": { "firstname": "John", "lastname": "Doe" },
  "role": "user",
  "addresses": []
}
```

### `POST /api/auth/login`
- Auth: No
- Body:
```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```
- Sets cookie: `token`

### `POST /api/auth/logout`
- Auth: Yes
- Clears cookie: `token`

### `GET /api/auth/user/me`
- Auth: Yes
- Returns current authenticated user.

### `GET /api/auth/user/addresses`
- Auth: Yes
- Returns user addresses.

### `POST /api/auth/user/addresses`
- Auth: Yes
- Body:
```json
{
  "street": "123 Main St",
  "city": "Bengaluru",
  "state": "KA",
  "zip": "560001",
  "country": "India"
}
```

### `DELETE /api/auth/user/addresses/:addressId`
- Auth: Yes
- Removes address by id.

---

## Product Service (`/api/product`)

### `POST /api/product/`
- Auth: Yes (`seller`)
- Content-Type: `multipart/form-data`
- Fields:
  - `title` (string)
  - `description` (string, optional)
  - `priceAmount` (number)
  - `priceCurrency` (`USD` or `INR`, optional)
  - `images` (files array)

### `GET /api/product/`
- Auth: No
- Query params (optional):
  - `q`
  - `minPrice`
  - `maxPrice`
  - `page`
  - `limit`
  - `seller`
  - `sortBy` (`price`, `title`, `createdAt`)
  - `sortOrder` (`asc`, `desc`)

### `GET /api/product/:id`
- Auth: No
- Returns product by id.

### `PATCH /api/product/:id`
- Auth: Yes (`seller`)
- Body (any subset):
```json
{
  "title": "New title",
  "description": "Updated desc",
  "priceAmount": 1499,
  "priceCurrency": "INR"
}
```

### `DELETE /api/product/:id`
- Auth: Yes (`seller`)
- Deletes own product.

### `GET /api/product/seller`
- Auth: Yes (`seller`)
- Query params (optional): `skip`, `limit`

---

## Cart Service (`/api/cart`)

### `POST /api/cart/`
- Auth: Yes (`user`)
- Creates or replaces cart products for current user.
- Body:
```json
{
  "products": [
    { "productId": "66123456789abcdef012345", "quantity": 2 },
    { "productId": "66123456789abcdef012346", "quantity": 1 }
  ]
}
```

### `GET /api/cart/`
- Auth: Yes (`user`)
- Returns current user's cart.

### `PATCH /api/cart/:productId`
- Auth: Yes (`user`)
- Updates quantity for one item.
- Body:
```json
{
  "quantity": 3
}
```

### `DELETE /api/cart/`
- Auth: Yes (`user`)
- Deletes current user's cart.

---

## Order Service (`/api/order`)

### `GET /api/order/`
- Auth: Yes (`user` or `seller`)
- Current placeholder route for service readiness.

---

## Local run commands

Run each service in its folder:

- `cd Auth && npm start`
- `cd Product && npm start`
- `cd Cart && npm start`
- `cd Order && npm start`

Default fallback ports in code:

- Auth: `4001`
- Product: `4002`
- Cart: `4003`
- Order: `4004`
