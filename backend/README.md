# CoStream API

NestJS REST API and Prisma/PostgreSQL backend for the CoStream movie-and-series catalog.

## Run locally

From the repository root, start PostgreSQL:

```sh
docker compose up -d postgres
```

Then configure and run the API:

```sh
cd backend
cp .env.example .env
npm ci
npm run prisma:generate
npm run prisma:deploy
npm run prisma:seed
npm run start:dev
```

The API listens on `http://localhost:3000/api`. The PostgreSQL development credentials in
`.env.example` are for local use only. Set a strong `DATABASE_URL` for any shared deployment.

## Main endpoints

`GET`, `POST`, `GET /:id`, `PATCH /:id`, and `DELETE /:id` CRUD routes are provided for
`/users`, `/titles`, `/seasons`, `/episodes`, `/subtitle-tracks`, `/watchlist`, and
`/watch-history`. Series are represented by `Title` records with `type=SERIES`; movies use
`type=MOVIE`. Request fields and response/error formats are defined in
[`../docs/appendix-b-api-contract.md`](../docs/appendix-b-api-contract.md).

## Data relationships

One series title has many seasons, and each season has many episodes (1-N at each step).
Each episode can have multiple subtitle tracks. Users and titles are many-to-many (N-N)
through `WatchlistItem`; `WatchHistory` separately records each user's episode position.
These explicit models support their relationship metadata and uniqueness rules.

See [`../docs/erd.md`](../docs/erd.md) for the ERD. Video/subtitle paths and episode
processing status are metadata only; this project does not upload or transcode media yet.
This milestone also has no authentication or authorization; demo users and roles are
catalog data, not a secure account system.
