# CoStream – Wireframes

Low-fidelity wireframes for **CoStream**, a movie and series streaming web app.
They define the layout, navigation and main user flows before any visual design or code.

## Design overview

- **Platform:** Desktop web
- **Fidelity:** Low-fidelity (grayscale boxes, placeholder images marked with X)
- **Tool:** Figma
- **Screens:** 8 (Home, Browse, My list, Detail, Player, Login, Register, Admin)

## Global layout

Every screen shares the same top navigation bar:

- Logo + "CoStream" brand name
- Links: Home, Browse, My list
- Search field
- User/profile icon

## Screens

### 1. Home
- Hero banner with featured title, metadata (date, genre, age rating, star rating),
  description and two action buttons
- "Trending" row of 5 content thumbnails

### 2. Browse
- "Explore" heading
- Search by title
- Genre filter chips
- Sort dropdown
- Grid of content thumbnails

### 3. My list
- Saved movies/series shown as cards
- A "remove" button under each item
- Horizontally scrollable

### 4. Detail (movie / series)
- Banner with title, metadata, description, poster image and action buttons
- "About this movie/series" section with metadata
- Episode list (episode 1, episode 2, ...) for series

### 5. Player
- "Back" button
- Title with episode number and duration
- Large video area
- Previous / Next episode controls

### 6. Login
- Email and password fields
- Login button

### 7. Register
- Email and password fields
- Register button

### 8. Admin view
- Sidebar: overview, content management
- Stats cards: total movies, total series, total episodes, average rating
- "Add content" button
- Searchable list of movies/series for management

## User flows

1. **Viewer:** Login → Home → Browse/Search → Detail → Play → Add to My list
2. **New user:** Register → Login → Home
3. **Admin:** Login → Admin overview → Search content → Add/manage content

## Features implied by the design

- Authentication (login/register)
- Content browsing, search, genre filtering and sorting
- Personal watchlist (add/remove)
- Series with multiple episodes
- Video playback with episode navigation
- Admin dashboard with content statistics and content management

## Notes / limitations

- Wireframes only: colors, typography and real images are not final
- Mobile/responsive layouts are not included
- Some screens (e.g. "Desktop - 4" is the Player, and the two "Login" frames are
  Login and Register) should be renamed in Figma for clarity

## Link

**Figma file:** [Open Figma Design](https://www.figma.com/design/APLSD46kUH3md3pvwedQy2/Untitled?node-id=0-1&p=f&t=bThwaIHGKjgVFrq7-0)