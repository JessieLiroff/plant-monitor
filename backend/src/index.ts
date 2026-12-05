import { db } from "./db.ts";

type Reading = {
  pin: number;
  name: string;
  raw: number;
  percentage: number;
};

async function fetchReadings(): Promise<Reading[]> {
  if (!process.env.ESP32_URL) {
    throw new Error("ESP32_URL environment variable is not set");
  }

  const response = await fetch(`${process.env.ESP32_URL}/api/readings`, {
    signal: AbortSignal.timeout(5000),
  });

  // Always handle HTTP errors (fetch only throws on network failure)
  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return await response.json();
}

async function main() {
  const daysSinceLast = db.prepare(
    "SELECT julianday('now') - julianday(MAX(CREATED_AT)) AS DAYS_SINCE FROM Readings",
  );

  const result = daysSinceLast.get() as { DAYS_SINCE: number | null };
  const days = result.DAYS_SINCE;

  if (days !== null && days < 3) {
    console.log(`Last reading ${days.toFixed(1)} days ago, skipping`);
    return;
  }

  const readings = await fetchReadings();

  const findPlant = db.prepare("SELECT ID FROM Plants WHERE PIN = ?");
  const findReading = db.prepare(
    "INSERT INTO Readings (PLANT_ID, RAW, PERCENTAGE) VALUES (?,  ?, ?)",
  );

  readings.forEach((reading) => {
    const plant = findPlant.get(reading.pin) as { ID: number } | undefined;

    if (!plant) {
      console.warn(`No plant found for PIN ${reading.pin}`);
      return;
    }
    findReading.run(plant.ID, reading.raw, reading.percentage);
  });
}

try {
  await main();
} catch (error) {
  // `error` is `unknown` here: anything can be thrown in JS, not just Errors.
  // `instanceof Error` narrows it so TS knows `.name` exists.
  process.exitCode = 1;

  if (error instanceof Error && error.name === "TimeoutError") {
    console.error("ESP32 unreachable", { error });
  } else {
    console.error(error);
  }
}
