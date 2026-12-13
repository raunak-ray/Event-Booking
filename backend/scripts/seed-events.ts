import fs from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { uploadImageToCloudinary } from "../src/config/cloudinary";
import { closeDatabase, db } from "../src/config/database";
import { env } from "../src/config/env";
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

const useCloudinary = env.NODE_ENV === "production";

async function downloadImageBuffer(
  eventCode: string,
): Promise<{ buffer: Buffer; ext: string }> {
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

  return { buffer, ext };
}

async function downloadAndSaveImage(eventCode: string): Promise<string> {
  const { buffer, ext } = await downloadImageBuffer(eventCode);

  fs.mkdirSync(EVENT_UPLOADS_DIR, { recursive: true });
  const filename = `${eventCode.toLowerCase()}${ext}`;
  await fs.promises.writeFile(path.join(EVENT_UPLOADS_DIR, filename), buffer);

  return `/uploads/events/${filename}`;
}

async function resolveSeedImageUrl(eventCode: string): Promise<string> {
  if (!useCloudinary) {
    return downloadAndSaveImage(eventCode);
  }

  const { buffer } = await downloadImageBuffer(eventCode);

  return uploadImageToCloudinary(buffer, {
    publicId: eventCode.toLowerCase(),
  });
}

function isCloudinaryUrl(imageUrl: string | null): boolean {
  return Boolean(imageUrl?.startsWith("https://res.cloudinary.com/"));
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
  },
  {
    eventCode: "CNF-2026-02",
    name: "Design Systems Summit 2026",
    description:
      "Full-day practitioner summit on design tokens, accessibility, and multi-brand UI architecture.",
    venue: "KTPO Convention Centre, Bengaluru",
    category: "conference",
    dateTime: daysFromNow(6, 9),
    pricePaise: 299900,
    totalSeats: 350,
  },
  {
    eventCode: "CON-2026-03",
    name: "Twilight Indie Amphitheater",
    description:
      "Open-air indie rock showcase with three regional headliners under the night sky.",
    venue: "JLN Amphitheater, New Delhi",
    category: "concert",
    dateTime: daysFromNow(9, 18),
    pricePaise: 119900,
    totalSeats: 500,
  },
  {
    eventCode: "SPT-2026-04",
    name: "Premier Futsal Night Clash",
    description:
      "High-tempo indoor 5-a-side championship semifinals with courtside seating.",
    venue: "Sardar Vallabhbhai Patel Indoor Stadium, Mumbai",
    category: "sports",
    dateTime: daysFromNow(12, 19),
    pricePaise: 79900,
    totalSeats: 400,
  },
  {
    eventCode: "THT-2026-05",
    name: "The Glass Menagerie Revival",
    description:
      "Contemporary stage production with live chamber scoring and minimalist set design.",
    venue: "Prithvi Theatre, Mumbai",
    category: "theatre",
    dateTime: daysFromNow(15, 19),
    pricePaise: 65000,
    totalSeats: 160,
  },
  {
    eventCode: "CNF-2026-06",
    name: "Applied AI Engineering Forum",
    description:
      "Deep-dive talks on evaluation harnesses, inference latency, and production agent patterns.",
    venue: "HICC Novotel, Hyderabad",
    category: "conference",
    dateTime: daysFromNow(18, 10),
    pricePaise: 349900,
    totalSeats: 280,
  },
  {
    eventCode: "CON-2026-07",
    name: "Winter Chamber Symphony Gala",
    description:
      "Sixty-piece philharmonic ensemble performing classical and cinematic repertoire.",
    venue: "NCPA Jamshed Bhabha Theatre, Mumbai",
    category: "concert",
    dateTime: daysFromNow(21, 19),
    pricePaise: 249900,
    totalSeats: 300,
  },
  {
    eventCode: "SPT-2026-08",
    name: "Coastal Half Marathon Expo & Race",
    description:
      "21.1km timed coastal route with pacing teams, hydration zones, and finisher medals.",
    venue: "Marine Drive Promenade, Kochi",
    category: "sports",
    dateTime: daysFromNow(24, 6),
    pricePaise: 99900,
    totalSeats: 800,
  },
  {
    eventCode: "THT-2026-09",
    name: "Midnight Monologues Anthology",
    description:
      "Five short solo plays exploring urban memory, ambition, and family.",
    venue: "Ranga Shankara, Bengaluru",
    category: "theatre",
    dateTime: daysFromNow(27, 20),
    pricePaise: 55000,
    totalSeats: 200,
  },
  {
    eventCode: "CNF-2026-10",
    name: "Cloud Native & Distributed Systems Day",
    description:
      "Workshops on PostgreSQL internals, observability pipelines, and zero-downtime deployments.",
    venue: "JW Marriott Convention Hall, Pune",
    category: "conference",
    dateTime: daysFromNow(30, 9),
    pricePaise: 219900,
    totalSeats: 240,
  },
  {
    eventCode: "WRK-2026-11",
    name: "TypeScript & Drizzle ORM Deep Dive",
    description:
      "Hands-on backend workshop building type-safe transactional APIs and schema migrations.",
    venue: "91springboard Indiranagar, Bengaluru",
    category: "workshop",
    dateTime: daysFromNow(33, 10),
    pricePaise: 129900,
    totalSeats: 80,
  },
  {
    eventCode: "CMD-2026-12",
    name: "Friday Night Standup Collective",
    description:
      "Ninety minutes of crisp observational comedy featuring five touring comics.",
    venue: "Habitat Comedy & Music Cafe, Mumbai",
    category: "comedy",
    dateTime: daysFromNow(36, 20),
    pricePaise: 49900,
    totalSeats: 140,
  },
  {
    eventCode: "EXH-2026-13",
    name: "Bauhaus & Modern Industrial Objects",
    description:
      "Curated design exhibition showcasing archival furniture, lighting, and graphic typography.",
    venue: "National Gallery of Modern Art, New Delhi",
    category: "exhibition",
    dateTime: daysFromNow(39, 11),
    pricePaise: 35000,
    totalSeats: 220,
  },
  {
    eventCode: "FST-2026-14",
    name: "Sunburn Acoustic Garden Sessions",
    description:
      "Sunset electronic-acoustic fusion festival with artisanal food pop-ups and vinyl stalls.",
    venue: "Mahalaxmi Lawns, Pune",
    category: "festival",
    dateTime: daysFromNow(42, 17),
    pricePaise: 189900,
    totalSeats: 600,
  },
  {
    eventCode: "WRK-2026-15",
    name: "Open Source Builders Meetup",
    description:
      "Community lightning talks, live code reviews, and contributor onboarding sprints.",
    venue: "T-Hub Phase 2, Hyderabad",
    category: "workshop",
    dateTime: daysFromNow(45, 16),
    pricePaise: 0,
    totalSeats: 150,
  },
  {
    eventCode: "CMD-2026-16",
    name: "Improv Unleashed Live Special",
    description:
      "Unscripted audience-prompted improv games and musical comedy sketches.",
    venue: "Medai The Stage, Chennai",
    category: "comedy",
    dateTime: daysFromNow(48, 19),
    pricePaise: 59900,
    totalSeats: 180,
  },
  {
    eventCode: "SPT-2026-17",
    name: "Deccan Cycling Criterium 2026",
    description:
      "Closed-circuit twilight road race with spectator grandstands and team pit lanes.",
    venue: "Necklace Road Circuit, Hyderabad",
    category: "sports",
    dateTime: daysFromNow(51, 17),
    pricePaise: 45000,
    totalSeats: 320,
  },
  {
    eventCode: "EXH-2026-18",
    name: "Interactive Light & Sound Biennale",
    description:
      "Large-scale kinetic sculptures and spatial audio rooms created by digital artists.",
    venue: "Victoria Memorial Courtyard, Kolkata",
    category: "exhibition",
    dateTime: daysFromNow(54, 18),
    pricePaise: 85000,
    totalSeats: 260,
  },
  {
    eventCode: "FST-2026-19",
    name: "Heritage Folk & Fusion Nights",
    description:
      "Three-hour open courtyard celebration uniting traditional ensembles with modern strings.",
    venue: "Jawahar Kala Kendra, Jaipur",
    category: "festival",
    dateTime: daysFromNow(57, 19),
    pricePaise: 135000,
    totalSeats: 420,
  },
  {
    eventCode: "CON-2026-20",
    name: "Community Terrace Vinyl Listening Night",
    description:
      "Free public rooftop session spinning classic soul, funk, and ambient records on analog hi-fi.",
    venue: "Sabarmati Riverfront Amphitheatre, Ahmedabad",
    category: "concert",
    dateTime: daysFromNow(60, 18),
    pricePaise: 0,
    totalSeats: 250,
  },
] as const;

async function seedEvents(): Promise<void> {
  console.log("Seeding 20 fresh Ticketry events with images...");
  console.log(
    `Image storage: ${useCloudinary ? "Cloudinary" : "local uploads"}\n`,
  );

  for (const item of SEED_EVENTS) {
    const [existing] = await db
      .select({ id: events.id, imageUrl: events.imageUrl })
      .from(events)
      .where(eq(events.eventCode, item.eventCode))
      .limit(1);

    const priceInr = (item.pricePaise / 100).toFixed(2);
    const summary = `${item.eventCode} | ${item.name} | ${item.category} | INR ${priceInr} | Seats: ${item.totalSeats}`;

    if (existing) {
      if (useCloudinary && isCloudinaryUrl(existing.imageUrl)) {
        console.log(`[EXISTS]  ${summary} | Image: ${existing.imageUrl}`);
        continue;
      }

      if (!useCloudinary && localUploadExists(existing.imageUrl)) {
        console.log(`[EXISTS]  ${summary} | Image: ${existing.imageUrl}`);
        continue;
      }

      const imageUrl = await resolveSeedImageUrl(item.eventCode);
      await db
        .update(events)
        .set({ imageUrl })
        .where(eq(events.id, existing.id));

      console.log(
        `[${useCloudinary ? "UPLOADED" : "UPDATED"}] ${summary} | Image: ${imageUrl}`,
      );
      continue;
    }

    const imageUrl = await resolveSeedImageUrl(item.eventCode);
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
      seatsAvailable: item.totalSeats,
    });

    console.log(`[CREATED] ${summary} | Image: ${imageUrl}`);
  }
}

try {
  await seedEvents();
} finally {
  await closeDatabase();
}
