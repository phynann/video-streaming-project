import {
  ContentType,
  EpisodeProcessingStatus,
  PrismaClient,
  UserRole,
} from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString)
  throw new Error("DATABASE_URL is required to seed the database.");
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main(): Promise<void> {
  await prisma.user.upsert({
    where: { email: "admin@costream.demo" },
    update: {
      username: "costream_admin",
      displayName: "CoStream Admin",
      role: UserRole.ADMIN,
    },
    create: {
      id: "demo-admin",
      email: "admin@costream.demo",
      username: "costream_admin",
      displayName: "CoStream Admin",
      role: UserRole.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: "viewer@costream.demo" },
    update: {
      username: "demo_viewer",
      displayName: "Demo Viewer",
      role: UserRole.MEMBER,
    },
    create: {
      id: "demo-viewer",
      email: "viewer@costream.demo",
      username: "demo_viewer",
      displayName: "Demo Viewer",
    },
  });

  const titles = [
    {
      id: "starlight-echo",
      title: "Starlight Echo",
      description:
        "A quiet radio operator hears a voice from a vanished star and sets out to find its source.",
      type: ContentType.MOVIE,
      year: 2025,
      rating: "PG-13",
      score: 9.2,
      popularity: 100,
      genre: "Sci-Fi",
      artClass: "starlight",
      featured: true,
      runtimeMinutes: 118,
    },
    {
      id: "paper-moon-cafe",
      title: "Paper Moon Café",
      description:
        "A new baker discovers a little comfort and a little magic in a neighborhood café.",
      type: ContentType.MOVIE,
      year: 2024,
      rating: "PG",
      score: 8.7,
      popularity: 93,
      genre: "Romance",
      artClass: "moon-cafe",
      featured: false,
      runtimeMinutes: 102,
    },
    {
      id: "harbor-of-stars",
      title: "Harbor of Stars",
      description:
        "A crew of salvage pilots follows a mysterious signal across the galaxy.",
      type: ContentType.SERIES,
      year: 2024,
      rating: "TV-14",
      score: 9.0,
      popularity: 94,
      genre: "Sci-Fi",
      artClass: "orbit",
      featured: false,
    },
  ] as const;

  for (const title of titles) {
    await prisma.title.upsert({
      where: { id: title.id },
      update: title,
      create: title,
    });
  }

  await prisma.season.upsert({
    where: { id: "season-harbor-of-stars-1" },
    update: { titleId: "harbor-of-stars", number: 1, title: "Season 1" },
    create: {
      id: "season-harbor-of-stars-1",
      titleId: "harbor-of-stars",
      number: 1,
      title: "Season 1",
    },
  });

  const episodes = [
    {
      id: "harbor-s1e1",
      seasonId: "season-harbor-of-stars-1",
      number: 1,
      title: "The Signal",
      description:
        "A strange transmission brings the crew together for one last salvage run.",
      durationMinutes: 32,
    },
    {
      id: "harbor-s1e2",
      seasonId: "season-harbor-of-stars-1",
      number: 2,
      title: "Open Water",
      description:
        "The crew finds an abandoned station drifting beyond the shipping lanes.",
      durationMinutes: 29,
    },
  ] as const;

  for (const episode of episodes) {
    await prisma.episode.upsert({
      where: { id: episode.id },
      update: { ...episode, processingStatus: EpisodeProcessingStatus.PENDING },
      create: { ...episode, processingStatus: EpisodeProcessingStatus.PENDING },
    });
  }

  await prisma.watchlistItem.upsert({
    where: {
      userId_titleId: { userId: "demo-viewer", titleId: "paper-moon-cafe" },
    },
    update: {},
    create: { userId: "demo-viewer", titleId: "paper-moon-cafe" },
  });

  await prisma.watchHistory.upsert({
    where: {
      userId_episodeId: {
        userId: "demo-viewer",
        episodeId: "harbor-s1e1",
      },
    },
    update: { lastPositionSeconds: 240 },
    create: {
      userId: "demo-viewer",
      episodeId: "harbor-s1e1",
      lastPositionSeconds: 240,
    },
  });
}

main()
  .catch((error: unknown) => {
    console.error("Unable to seed the CoStream database.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
