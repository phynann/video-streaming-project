# CoStream — Week 4 Check 1 Specification

## Scope

CoStream is a static, responsive streaming frontend prototype for both feature films and episodic series. It uses mock catalog data and browser-only state; it has no backend, database, real account system, or production streaming service. “Watching” in this milestone means interacting with a clearly labeled demo player, not playing licensed video content. Series include seasons and episodes as static metadata.

## User roles

- **Guest:** A visitor who can explore the public catalog and try the demo registration and login forms.
- **Registered User:** The intended viewer role for saved titles and playback progress. Account status is not authenticated or synchronized with a server.
- **Admin:** A content curator using the mock content dashboard. Admin changes exist only in the page’s local frontend state.

## User stories

### US-01 — Discover movies and series on the home page

**Role:** Guest  
**Description:** As a Guest, I want to see featured titles and curated rows so that I can find a movie or series to watch.

**Acceptance criteria**

1. The home page displays a featured title with its title, description, genre, year, rating, and Play and My List actions.
2. The page displays Trending Now, Popular Movies, Recently Added, Top Rated, and Series to Explore rows; Continue Watching appears when demo progress exists.
3. Each card identifies whether its title is a movie or series and displays its title, year, and score.
4. Horizontal rows can be scrolled on touch and desktop layouts, and selecting a card opens that title’s detail page.
5. The page uses static mock data and remains usable at desktop, tablet, and mobile widths.

### US-02 — Browse, search, and filter the catalog

**Role:** Guest  
**Description:** As a Guest, I want to find and filter movies and series so that I can quickly locate a title that interests me.

**Acceptance criteria**

1. Browse lists both movies and series from the static catalog and provides search by title or description.
2. A content-type filter provides All, Movies, and Series; genre filters include Action, Adventure, Comedy, Drama, Fantasy, Romance, and Sci-Fi.
3. Search, content type, and genre can be combined; changing a filter updates results and the matching-title count without reloading the page.
4. Popular, Newest, and Highest Rated sorting options reorder the matching titles.
5. When no title matches, an empty state and a control to clear the filters are displayed.
6. Selecting a card opens the corresponding movie or series detail page.

### US-03 — View a movie or series detail page

**Role:** Guest  
**Description:** As a Guest, I want to view title details so that I can decide whether to watch a movie or start a series.

**Acceptance criteria**

1. A valid detail route displays the title’s backdrop, poster, title, description, genre, release year, content rating, and score.
2. Movie details show runtime. Series details show season and episode totals and provide a season selector with that season’s episode list.
3. Selecting a series episode opens Watch for the selected season and episode; the primary series action starts the first available episode.
4. The page provides an Add to My List or Remove from My List action whose label reflects the saved state.
5. An unknown title ID displays a not-found state with a route back to Browse.

### US-04 — Register for a demo account

**Role:** Guest  
**Description:** As a Guest, I want to complete a registration form so that I can preview the account-entry experience.

**Acceptance criteria**

1. Register contains email and password fields, a password visibility control, and a link to Login.
2. Submitting with either field empty displays a clear field-specific error.
3. An email that does not match the accepted email format is rejected with a clear error.
4. A password shorter than 8 characters is rejected; a password of 8 or more characters passes the length check.
5. A valid submission displays a demo-only confirmation and does not create an account or store/send credentials.

### US-05 — Log in to the demo

**Role:** Registered User  
**Description:** As a Registered User, I want to submit the login form so that I can preview the sign-in flow.

**Acceptance criteria**

1. Login contains email and password fields, a password visibility control, and a link to Register.
2. Empty fields, an invalid email, and a password shorter than 8 characters each produce clear validation feedback.
3. A valid submission displays a demo-only message; it does not authenticate a user or create a secure session.
4. Credentials are not sent to a service or persisted by the frontend.

### US-06 — Watch a movie or series episode

**Role:** Registered User  
**Description:** As a Registered User, I want to use the demo player for a movie or a selected series episode so that I can preview the streaming experience.

**Acceptance criteria**

1. A movie watch route displays the movie title and information, a Back to Details action, and a clearly visible demo-player label.
2. A series watch route identifies the selected season and episode, displays the episode list for that season, and supports selecting another episode.
3. Previous and Next controls navigate between movies or between a series’ episodes; controls are disabled at the relevant catalog or series boundaries.
4. Play/pause, seek, volume/mute, and fullscreen controls respond to user input, and progress is associated with the selected movie or episode.
5. The player does not embed copyrighted video or claim to provide real streaming.

### US-07 — Manage My List and continue watching

**Role:** Registered User  
**Description:** As a Registered User, I want to save movies and series and keep demo playback progress so that I can return to them later.

**Acceptance criteria**

1. Movies and series can be added to or removed from My List on their detail pages and appear as cards on My List.
2. A saved title can also be removed from My List without opening its detail page.
3. My List and playback progress are stored in browser `localStorage` and remain available after reload in the same browser.
4. Continue Watching displays progress for movies and series; resuming a series opens the episode associated with that progress.
5. When no titles are saved, My List displays an empty state and a route to Browse.
6. Saved content and progress are local demo data, not account-synchronized.

### US-08 — Manage movies and series

**Role:** Admin  
**Description:** As an Admin, I want to manage both content types and their metadata so that I can preview catalog-management workflows.

**Acceptance criteria**

1. The dashboard displays separate total counts for movies, series, and episodes; episode totals equal the sum of episodes across all series seasons.
2. The content table displays type, title, genre, year, rating, score, and movie runtime or series season/episode totals.
3. Search by title/description and filters by content type and genre update the visible table and result count.
4. The Admin can add and edit movies with title, description, genre, year, rating, score, and runtime.
5. The Admin can add and edit series with the same shared metadata and at least one season containing at least one episode; episode season/number, title, duration, and synopsis are validated.
6. Deleting either content type requires confirmation; canceling confirmation leaves the content unchanged.
7. Add, edit, and delete operations update page-local state only and are not persisted to a backend or across reloads.
8. The dashboard navigation and table remain usable on mobile-sized screens.
