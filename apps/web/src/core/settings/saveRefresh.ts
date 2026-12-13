import type { MeshSession } from "@core/kmp/session.ts";
import { RESTART_WAIT_MS, RECONNECT_WAIT_MS } from "./saveProgress.ts";

/** A successful write is followed by settings from a new node handshake. */
export function refreshAfterSave(
  session: MeshSession,
  onReload: () => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    let leftOldConnection = false;
    let settled = false;
    let fallback: ReturnType<typeof setTimeout>;
    let deadline: ReturnType<typeof setTimeout>;
    const cleanups: Array<() => void> = [];
    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(fallback);
      clearTimeout(deadline);
      for (const off of cleanups) off();
      if (error) reject(error);
      else resolve();
    };
    cleanups.push(
      session.events.onConnectionState.subscribe((state) => {
        if (state.kind !== "connected") leftOldConnection = true;
      }),
    );
    cleanups.push(
      session.progress.subscribe((progress) => {
        if (leftOldConnection && progress.phase === "configured") finish();
      }),
    );
    // A USB soft restart can leave the port open. Don't call the optimistic
    // editor state "saved" indefinitely: reconnect explicitly and read it back.
    fallback = setTimeout(() => {
      if (leftOldConnection || settled) return;
      onReload();
      leftOldConnection = true;
      void session
        .rehandshake()
        .catch((error: unknown) =>
          finish(error instanceof Error ? error : new Error(String(error))),
        );
    }, RESTART_WAIT_MS);
    deadline = setTimeout(
      () =>
        finish(
          new Error(
            "Settings were sent, but the node could not be reloaded. Reconnect to verify its settings.",
          ),
        ),
      RESTART_WAIT_MS + RECONNECT_WAIT_MS,
    );
  });
}
