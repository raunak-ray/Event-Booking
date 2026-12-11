import fs from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { closeDatabase, db } from "../src/config/database";
import { events } from "../src/db/schema/index";
import { EVENT_UPLOADS_DIR } from "../src/middleware/upload.middleware";

const MIME_TO_EXT = new Map<string, string>([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
  ["image/avif", ".avif"],
]);

function daysFromNow(days: number, hour = 19): Date {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  date.setHours(hour, 0, 0, 0);
  return date;
}

function getImageSourceUrl(eventCode: string): string {
  return `https://picsum.photos/seed/${encodeURIComponent(eventCode.toLowerCase())}/1200/800`;
}

async function downloadAndSaveImage(eventCode: string): Promise<string> {
  const sourceUrl = getImageSourceUrl(eventCode);
  const response = await fetch(sourceUrl, {
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(
      `Failed to download image for ${eventCode}: HTTP ${response.status}`,
    );
  }

  const contentType =
    response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() ??
    "image/jpeg";
  const ext = MIME_TO_EXT.get(contentType) ?? ".jpg";
  const buffer = Buffer.from(await response.arrayBuffer());

  if (buffer.length === 0) {
    throw new Error(`Downloaded empty image buffer for ${eventCode}`);
  }

  fs.mkdirSync(EVENT_UPLOADS_DIR, { recursive: true });
  const filename = `${eventCode.toLowerCase()}${ext}`;
  await fs.promises.writeFile(path.join(EVENT_UPLOADS_DIR, filename), buffer);

  return `/uploads/events/${filename}`;
}

function localUploadExists(imageUrl: string | null): boolean {
  if (!imageUrl || !imageUrl.startsWith("/uploads/events/")) {
    return false;
  }
  const filename = path.basename(imageUrl);
  return fs.existsSync(path.join(EVENT_UPLOADS_DIR, filename));
}

const SEED_EVENTS = [
  {
    eventCode: "CON-2026-01",
    name: "Blue Note Late Jazz Quartet",
    description:
      "An intimate evening of modern acoustic jazz featuring four acclaimed soloists.",
    venue: "Royal Opera House, Mumbai",
    category: "concert",
    dateTime: daysFromNow(3, 20),
    pricePaise: 149900,
    totalSeats: 180,
    seatsAvailable: 64,
  },
  {
    eventCode: "CNF-2026-02",
    name: "Design Systems Summit 2026",
    description:
      "Full-day practitioner summit on design tokens, accessibility, and multi-brand UI architecture.",
    venue: "KTPO Convention Centre, Bengaluru",
    category: "conference",
    dateTime: daysFromNow(7, 9),
    pricePaise: 299900,
    totalSeats: 350,
    seatsAvailable: 142,
  },
  {
    eventCode: "CON-2026-03",
    name: "Twilight Indie Amphitheater",
    description:
      "Open-air indie rock showcase with three regional headliners under the night sky.",
    venue: "JLN Amphitheater, New Delhi",
    category: "concert",
    dateTime: daysFromNow(12, 18),
    pricePaise: 119900,
    totalSeats: 500,
    seatsAvailable: 0,
  },
  {
    eventCode: "SPT-2026-04",
    name: "Premier Futsal Night Clash",
    description:
      "High-tempo indoor 5-a-side championship semifinals with courtside seating.",
    venue: "Sardar Vallabhbhai Patel Indoor Stadium, Mumbai",
    category: "sports",
    dateTime: daysFromNow(15, 19),
    pricePaise: 79900,
    totalSeats: 400,
    seatsAvailable: 215,
  },
  {
    eventCode: "THT-2026-05",
    name: "The Glass Menagerie Revival",
    description:
      "Contemporary stage production with live chamber scoring and minimalist set design.",
    venue: "Prithvi Theatre, Mumbai",
    category: "theatre",
    dateTime: daysFromNow(18, 19),
    pricePaise: 65000,
    totalSeats: 160,
    seatsAvailable: 48,
  },
  {
    eventCode: "CNF-2026-06",
    name: "Applied AI Engineering Forum",
    description:
      "Deep-dive talks on evaluation harnesses, inference latency, and production agent patterns.",
    venue: "HICC Novotel, Hyderabad",
    category: "conference",
    dateTime: daysFromNow(22, 10),
    pricePaise: 349900,
    totalSeats: 280,
    seatsAvailable: 95,
  },
  {
    eventCode: "CON-2026-07",
    name: "Winter Chamber Symphony Gala",
    description:
      "Sixty-piece philharmonic ensemble performing classical and cinematic repertoire.",
    venue: "NCPA Jamshed Bhabha Theatre, Mumbai",
    category: "concert",
    dateTime: daysFromNow(28, 19),
    pricePaise: 249900,
    totalSeats: 300,
    seatsAvailable: 120,
  },
  {
    eventCode: "SPT-2026-08",
    name: "Coastal Half Marathon Expo & Race",
    description:
      "21.1km timed coastal route with pacing teams, hydration zones, and finisher medals.",
    venue: "Marine Drive Promenade, Kochi",
    category: "sports",
    dateTime: daysFromNow(33, 6),
    pricePaise: 99900,
    totalSeats: 800,
    seatsAvailable: 430,
  },
  {
    eventCode: "THT-2026-09",
    name: "Midnight Monologues Anthology",
    description:
      "Five short solo plays exploring urban memory, ambition, and family.",
    venue: "Ranga Shankara, Bengaluru",
    category: "theatre",
    dateTime: daysFromNow(38, 20),
    pricePaise: 55000,
    totalSeats: 200,
    seatsAvailable: 88,
  },
  {
    eventCode: "CNF-2026-10",
    name: "Cloud Native & Distributed Systems Day",
    description:
      "Workshops on PostgreSQL internals, observability pipelines, and zero-downtime deployments.",
    venue: "JW Marriott Convention Hall, Pune",
    category: "conference",
    dateTime: daysFromNow(45, 9),
    pricePaise: 219900,
    totalSeats: 240,
    seatsAvailable: 175,
  },
  {
    eventCode: "THT-2025-11",
    name: "Monsoon Stage Classics",
    description: "Archived festival matinee staging classic regional plays.",
    venue: "Academy of Fine Arts, Kolkata",
    category: "theatre",
    dateTime: daysFromNow(-6, 18),
    pricePaise: 45000,
    totalSeats: 150,
    seatsAvailable: 20,
  },
  {
    eventCode: "SPT-2025-12",
    name: "City Open Badminton Cup",
    description: "Completed regional invitational singles and doubles finals.",
    venue: "Kanteerava Indoor Stadium, Bengaluru",
    category: "sports",
    dateTime: daysFromNow(-14, 17),
    pricePaise: 60000,
    totalSeats: 300,
    seatsAvailable: 45,
  },
] as const;

async function seedEvents(): Promise<void> {
  console.log("Seeding Ticketry development events with images...\n");

  for (const item of SEED_EVENTS) {
    const [existing] = await db
      .select({ id: events.id, imageUrl: events.imageUrl })
      .from(events)
      .where(eq(events.eventCode, item.eventCode))
      .limit(1);

    const priceInr = (item.pricePaise / 100).toFixed(2);
    const summary = `${item.eventCode} | ${item.name} | ${item.category} | INR ${priceInr} | Seats: ${item.seatsAvailable}/${item.totalSeats}`;

    if (existing) {
      if (localUploadExists(existing.imageUrl)) {
        console.log(`[EXISTS]  ${summary} | Image: ${existing.imageUrl}`);
        continue;
      }

      const imageUrl = await downloadAndSaveImage(item.eventCode);
      await db
        .update(events)
        .set({ imageUrl })
        .where(eq(events.id, existing.id));

      console.log(`[UPDATED] ${summary} | Image: ${imageUrl}`);
      continue;
    }

    const imageUrl = await downloadAndSaveImage(item.eventCode);
    await db.insert(events).values({
      eventCode: item.eventCode,
      name: item.name,
      description: item.description,
      imageUrl,
      venue: item.venue,
      category: item.category,
      dateTime: item.dateTime,
      pricePaise: item.pricePaise,
      totalSeats: item.totalSeats,
      seatsAvailable: item.seatsAvailable,
    });

    console.log(`[CREATED] ${summary} | Image: ${imageUrl}`);
  }
}

try {
  await seedEvents();
} finally {
  await closeDatabase();
}
