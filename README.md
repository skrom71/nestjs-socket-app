## Install

```bash
npm install
```

## Settings

```env
NODE_ENV=development

APPLICATION_PORT=4000

POSTGRES_USER='root'
POSTGRES_PASSWORD='your-pass'
POSTGRES_HOST='localhost'
POSTGRES_PORT=5433
POSTGRES_DB='nestjs-socket-app'
POSTGRES_URI='postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB}'

JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
ACCESS_TOKEN_EXPIRES_IN=900
REFRESH_TOKEN_EXPIRES_IN=604800
COOKIE_DOMAIN=localhost
COOKIES_SECRET=your_cookies_secret
```

## Run Postgres

```bash
docker compose up -d
```

## Prisma db push and generate

```bash
prisma db push && prisma generate
```

## Add placeholder data

```bash
npx ts-node prisma/seed.ts
```

## Run

```bash
npm run start:dev
```

## Docs

```
http://localhost:4000/docs
```
