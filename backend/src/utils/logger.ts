import { getTimeStamp } from "./helpers";

// Logs a user action, e.g. [Action] user=abc action=EVENT_CREATE eventId=3
export function logAction(
  userId: string | undefined,
  action: string,
  details?: string,
): void {
  const suffix = details ? ` ${details}` : "";
  console.log(
    `[${getTimeStamp()}] [Action] user=${userId ?? "anonymous"} action=${action}${suffix}`,
  );
}

export function logWorker(worker: string, message: string): void {
  console.log(`[${getTimeStamp()}] [Worker] ${worker} ${message}`);
}

export function logWorkerError(
  worker: string,
  message: string,
  error: unknown,
): void {
  console.error(`[${getTimeStamp()}] [Worker] ${worker} ${message}`, error);
}
