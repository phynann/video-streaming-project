# Appendix B — CoStream API Contract

Base URL: `http://localhost:3000/api`

All request and success-response bodies use JSON. IDs are opaque strings. Resource collections
are returned as JSON arrays; an individual resource is returned as a JSON object.

## Resources

| Resource | Fields | Rules |
|---|---|---|
| User | `id`, `email`, `username`, `displayName`, `role`, `createdAt`, `updatedAt` | Email and username are unique; username is 3–32 letters, digits, or underscores. Role is `MEMBER` or `ADMIN` and defaults to `MEMBER`. A nullable `passwordHash` is reserved for M3 and is never accepted or returned by this API. |
| Title | `id`, `title`, `description`, `type`, `year`, `rating`, `score`, `popularity`, `genre`, `artClass`, `featured`, `runtimeMinutes`, timestamps | Type is `MOVIE` or `SERIES`; score is 0–10; year is 1888 through current year + 5. Movies require positive `runtimeMinutes`; series omit it (or use `null` when changing a movie to a series). |
| Season | `id`, `titleId`, `number`, `title`, timestamps | Belongs to a series; season number is positive and unique within that series. |
| Episode | `id`, `seasonId`, `number`, `title`, `description`, `durationMinutes`, `processingStatus`, video paths, timestamps | Belongs to a season; episode number and duration are positive. Episode numbers are unique within a season. Video paths are storage references, not uploaded files. |
| Subtitle track | `id`, `episodeId`, `language`, `filePath`, `isDefault`, `createdAt` | Belongs to an episode; language uses a language tag and is unique per episode. The API stores a file path; it does not upload the VTT file. |
| Watchlist item | `id`, `userId`, `titleId`, `createdAt` | Both references must exist; each user/title pair is unique. Responses include the referenced `title`. |
| Watch history | `id`, `userId`, `episodeId`, `lastPositionSeconds`, `lastWatchedAt` | Both references must exist; position cannot be negative; each user/episode pair is unique. Responses include the episode. |

## Routes

Each listed resource supports the following CRUD operations. `PATCH` accepts any non-empty
subset of that resource's writable fields; `id` and generated timestamps are read-only.

| Method | Path | Success |
|---|---|---|
| `GET` | `/users`, `/titles`, `/seasons`, `/episodes`, `/subtitle-tracks`, `/watchlist`, `/watch-history` | `200` with resource array |
| `POST` | `/users`, `/titles`, `/seasons`, `/episodes`, `/subtitle-tracks`, `/watchlist`, `/watch-history` | `201` with created resource |
| `GET` | `/{resource}/:id` | `200` with resource |
| `PATCH` | `/{resource}/:id` | `200` with updated resource |
| `DELETE` | `/{resource}/:id` | `204` with empty body |

Resource path segments are plural. Optional filters: `GET /titles?type=MOVIE|SERIES`,
`GET /seasons?titleId=:id`, `GET /episodes?seasonId=:id`,
`GET /subtitle-tracks?episodeId=:id`, and `GET /watchlist?userId=:id` or
`GET /watch-history?userId=:id`.

Example create title:

```json
{
  "title": "Starlight Echo",
  "description": "A radio operator follows a mysterious signal.",
  "type": "MOVIE",
  "year": 2025,
  "rating": "PG-13",
  "score": 9.2,
  "genre": "Sci-Fi",
  "artClass": "starlight",
  "runtimeMinutes": 118
}
```

## Status codes and errors

- `200 OK`: successful read or update.
- `201 Created`: resource created.
- `204 No Content`: resource deleted.
- `400 Bad Request`: invalid DTO/query fields, invalid movie/series fields, or invalid relation.
- `404 Not Found`: requested resource or referenced user, title, season, or episode does not exist.
- `409 Conflict`: duplicate email/username, duplicate watchlist pair, duplicate season or
  episode number, duplicate subtitle language per episode, or duplicate watch-history pair.
- `500 Internal Server Error`: unexpected server failure; implementation details are not exposed.

All errors use this JSON shape (`message` is a string or an array of validation messages):

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": ["email must be an email"],
  "path": "/api/users",
  "timestamp": "2026-12-11T03:00:00.000Z"
}
```

The API rejects unknown request properties and validates request bodies before database writes.
Subscription/payment is out of scope in the proposal. This API also does not yet implement
authentication, file uploads, or video transcoding.
