# Project Decisions

This log records the direction of the Week 4 static frontend milestone. Dates are UTC on 2026-11-15. Where a decision changed, both the original choice and its replacement are recorded.

| Decision | Reason and current status |
|---|---|
| Use Vue 3, Vite, Vue Router, and CSS. | These were specified as the project technology. Vue 3 Composition API with `<script setup>` and Vite remain the implementation approach. |
| **Language:** JavaScript was in the initial technology request; TypeScript replaced it. | The initial scaffold used JavaScript. The user later explicitly required TypeScript, so current application source is TypeScript (`.ts` and Vue `<script setup lang="ts">`); the browser receives compiled JavaScript. |
| Use reusable components and a clean separation of components, views, router, data, assets, and styles. | This was required for maintainability and consistent shared UI. The app uses shared navigation, cards, rows, hero, auth form, and player components. |
| Use a responsive, dark cinematic interface with white and purple accents. | The user requested this visual direction for the browsing experience. It remains the presentation direction for the mixed movie-and-series catalog. |
| **Brand and content:** use CoStream; support both movies and episodic series. | CoStream branding replaced the initial AniStream name. The content model was first changed from anime to movies; the user later clarified that the project also contains series with seasons and episodes. The current catalog and screens therefore support both content types. |
| Do not connect a backend or database during the initial milestone. | This was an explicit development constraint. Registration/login are demonstrations only; the player simulates controls and is not a streaming service. |
| Persist My List and Continue Watching in browser `localStorage`, without account synchronization. | The user requested demo persistence while explicitly excluding production account synchronization. Progress is associated with a movie or a series episode. |
| Keep admin add/edit/delete changes in local frontend state; require confirmation before deletion. | This provides a functional prototype without a backend. The dashboard supports both content types; series episode counts are derived from their seasons. Changes are not durable across reloads. |


