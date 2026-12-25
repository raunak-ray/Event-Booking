import { logWorker, logWorkerError } from "../../utils/logger";
import { BookingsRepository } from "./bookings.repository";

const WORKER_NAME = "hold-expiry";
const EXPIRY_INTERVAL_MS = 30 * 1000;
const repository = new BookingsRepository();

export function startBookingExpiryWorker(): () => Promise<void> {
  let running = false;
  let stopped = false;
  let activeTick: Promise<void> | null = null;

  logWorker(
    WORKER_NAME,
    `started intervalMs=${EXPIRY_INTERVAL_MS} batchLimit=100`,
  );

  async function executeTick(): Promise<void> {
    const startedAt = Date.now();

    try {
      const now = new Date();
      const ids = await repository.findExpiredHoldIds(now);
      let expired = 0;
      let skipped = 0;

      for (const id of ids) {
        const result = await repository.expireHoldAtomically(id, now);

        if (!result) {
          skipped += 1;
          logWorker(
            WORKER_NAME,
            `hold skipped bookingId=${id} reason=not_due_or_already_processed`,
          );
          continue;
        }

        expired += 1;
        logWorker(
          WORKER_NAME,
          `hold expired bookingId=${result.bookingId} bookingCode=${result.bookingCode} eventId=${result.eventId} quantity=${result.quantity} seatsAvailable=${result.seatsAvailable} holdExpiredAt=${result.holdExpiresAt.toISOString()}`,
        );
      }

      logWorker(
        WORKER_NAME,
        `tick completed candidates=${ids.length} expired=${expired} skipped=${skipped} durationMs=${Date.now() - startedAt}`,
      );
    } catch (error) {
      logWorkerError(WORKER_NAME, "tick failed", error);
    } finally {
      running = false;
      activeTick = null;
    }
  }

  function run(): void {
    if (stopped) {
      return;
    }

    if (running) {
      logWorker(WORKER_NAME, "tick skipped reason=previous_tick_running");
      return;
    }

    running = true;
    activeTick = executeTick();
  }

  const timer = setInterval(run, EXPIRY_INTERVAL_MS);
  timer.unref();
  run();

  return async () => {
    if (stopped) {
      return;
    }

    stopped = true;
    clearInterval(timer);
    await activeTick;
    logWorker(WORKER_NAME, "stopped");
  };
}
