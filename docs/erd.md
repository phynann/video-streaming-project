# CoStream Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ WATCHLIST_ITEM : saves
    TITLE ||--o{ WATCHLIST_ITEM : appears_in
    TITLE ||--o{ SEASON : has
    SEASON ||--o{ EPISODE : contains
    EPISODE ||--o{ SUBTITLE_TRACK : has
    USER ||--o{ WATCH_HISTORY : records
    EPISODE ||--o{ WATCH_HISTORY : appears_in

    USER {
        string id PK
        string email UK
        string username UK
        string passwordHash
        string displayName
        enum role
        datetime createdAt
        datetime updatedAt
    }

    TITLE {
        string id PK
        string title
        string description
        enum type
        int year
        string rating
        float score
        float popularity
        string genre
        string artClass
        boolean featured
        int runtimeMinutes
        datetime createdAt
        datetime updatedAt
    }

    SEASON {
        string id PK
        string titleId FK
        int number
        string title
        datetime createdAt
        datetime updatedAt
    }

    EPISODE {
        string id PK
        string seasonId FK
        int number
        string title
        string description
        int durationMinutes
        enum processingStatus
        string sourceVideoPath
        string playbackVideoPath
        string thumbnailPath
        datetime createdAt
        datetime updatedAt
    }

    SUBTITLE_TRACK {
        string id PK
        string episodeId FK
        string language
        string filePath
        boolean isDefault
        datetime createdAt
    }

    WATCHLIST_ITEM {
        string id PK
        string userId FK
        string titleId FK
        datetime createdAt
    }

    WATCH_HISTORY {
        string id PK
        string userId FK
        string episodeId FK
        int lastPositionSeconds
        datetime lastWatchedAt
    }
```

`TITLE.type` distinguishes `MOVIE` from `SERIES`. A series can have seasons and episodes;
movies have no seasons and use `runtimeMinutes` instead. The API only allows seasons on
series titles. User/title watchlists are many-to-many through `WATCHLIST_ITEM`; the
`(userId, titleId)` pair is unique. One `WATCH_HISTORY` row tracks a user's progress in one
episode, with a unique `(userId, episodeId)` pair.

`passwordHash` is reserved for authentication and is nullable until the M3 login flow is
implemented. It is not accepted or returned by the current API.

Video and subtitle files are stored outside PostgreSQL; the database stores their paths.
Episode processing status and file paths describe metadata only: upload and transcoding
workers are not implemented yet.
