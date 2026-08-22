# Shoes Shop Laravel Backend

Laravel API for the K-WALKS storefront.

## Requirements

- PHP 8.2+
- Composer
- SQLite (default) or MySQL

## Setup

```bash
cd backend
composer install
cp .env.example .env   # if .env is missing
php artisan key:generate
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000
```

API base URL: `http://127.0.0.1:8000/api`

Default admin login:

- Email: `admin@steavkicks.shop`
- Password: `admin12345`

## API Surface

- `GET /api/products` - product listing (`category`, `q`, `featured` query params)
- `GET /api/products/{slug}` - product detail
- `POST /api/cart` - create or update cart lines
- `POST /api/checkout` - checkout intent
- `POST /api/auth/login` - admin login (returns Sanctum token)
- `GET /api/admin/orders` - admin order table (Bearer token)
- `POST /api/admin/products` - create products (Bearer token)

## Frontend Integration

Set in `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

The React app loads products from the API when this variable is set.
