import fs from "node:fs/promises";
import path from "node:path";

type ExperimentResults = {
  participants: any[];
  ratings: any[];
  events: any[];
};

const resultsPath = path.join(process.cwd(), "data", "experiment_results.json");

async function readResults(): Promise<ExperimentResults> {
  try {
    const raw = await fs.readFile(resultsPath, "utf8");
    return JSON.parse(raw) as ExperimentResults;
  } catch {
    return { participants: [], ratings: [], events: [] };
  }
}

async function writeResults(results: ExperimentResults) {
  await fs.writeFile(resultsPath, `${JSON.stringify(results, null, 2)}\n`, "utf8");
}

export async function upsertParticipant(participant: Record<string, any>) {
  const results = await readResults();
  const participantId = String(participant.participant_id ?? "").trim();
  const now = new Date().toISOString();

  if (!participantId) {
    throw new Error("participant_id is required");
  }

  const existingIndex = results.participants.findIndex(
    (item) => String(item.participant_id) === participantId,
  );
  const nextParticipant = {
    ...(existingIndex >= 0 ? results.participants[existingIndex] : {}),
    ...participant,
    participant_id: participantId,
    updated_at: now,
    created_at: existingIndex >= 0 ? results.participants[existingIndex].created_at : now,
  };

  if (existingIndex >= 0) {
    results.participants[existingIndex] = nextParticipant;
  } else {
    results.participants.push(nextParticipant);
  }

  await writeResults(results);
  return nextParticipant;
}

export async function appendRating(rating: Record<string, any>) {
  const results = await readResults();
  const now = new Date().toISOString();
  const nextRating = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...rating,
    created_at: now,
  };

  results.ratings.push(nextRating);
  await writeResults(results);
  return nextRating;
}

export async function appendEvent(event: Record<string, any>) {
  const results = await readResults();
  const now = new Date().toISOString();
  const nextEvent = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...event,
    created_at: now,
  };

  results.events.push(nextEvent);
  await writeResults(results);
  return nextEvent;
}
