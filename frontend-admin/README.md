# K-WALK Admin Dashboard

Professional commerce admin for the K-WALK shoe store.

## Run

```bash
cd frontend-admin
npm install
npm run dev
```

Open: `http://127.0.0.1:5174`

## Login

- Email: `admin@steavkicks.shop`
- Password: `admin12345`

## Features

- **Dashboard** — revenue, orders, products, low stock alerts
- **Products** — add, edit, delete shoes; search & filter by category
- **Add Shoe** — full product creation form
- **Orders** — view orders and update status (pending → delivered)
- **Banners & Media** — upload homepage and spotlight images

## Folder

```
frontend-admin/
  src/
    api/           API client
    components/    layout, forms, cards
    context/       auth + store state
    pages/         dashboard, products, orders, media
    styles/        admin.css
```

## Env

```
VITE_API_BASE_URL=http://127.0.0.1:8000/api
VITE_STORE_URL=http://127.0.0.1:5173
```
