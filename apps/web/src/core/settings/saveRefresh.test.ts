import { signal } from "@preact/signals-core";
import { Emitter } from "@core/kmp/emitter.ts";
import type { ConnectionProgress, MeshSession } from "@core/kmp/session.ts";
import type { ConnectionStateJs } from "@meshtastic/sdk-kmp";
import { afterEach, describe, expect, it, vi } from "vitest";
import { state } from "@core/kmp/fakeClient.ts";
import { RECONNECT_WAIT_MS, RESTART_WAIT_MS } from "./saveProgress.ts";
import { refreshAfterSave } from "./saveRefresh.ts";

function fixture() {
  const onConnectionState = new Emitter<ConnectionStateJs>();
  const progress = signal<ConnectionProgress>({ phase: "idle" });
  const rehandshake = vi.fn(async () => {});
  const session = {
    events: { onConnectionState },
    progress,
    rehandshake,
  } as unknown as MeshSession;
  return { session, onConnectionState, progress, rehandshake };
}

afterEach(() => vi.useRealTimers());

describe("reload after Save", () => {
  it("waits for the fresh handshake after a natural reboot", async () => {
    vi.useFakeTimers();
    const f = fixture();
    const done = vi.fn();
    const pending = refreshAfterSave(f.session, vi.fn()).then(done);
    f.onConnectionState.dispatch(state("reconnecting"));
    f.progress.value = {
      phase: "configuring",
      received: {
        config: 0,
        modules: 0,
        channels: 0,
        nodes: 0,
        myInfo: false,
        metadata: false,
      },
    };
    await Promise.resolve();
    expect(done).not.toHaveBeenCalled();
    f.progress.value = {
      ...f.progress.peek(),
      phase: "configured",
    } as ConnectionProgress;
    await pending;
    await vi.advanceTimersByTimeAsync(RESTART_WAIT_MS);
    expect(done).toHaveBeenCalledOnce();
    expect(f.rehandshake).not.toHaveBeenCalled();
  });

  it("explicitly reconnects if a save never drops the USB link", async () => {
    vi.useFakeTimers();
    const f = fixture();
    const loading = vi.fn();
    const done = vi.fn();
    const pending = refreshAfterSave(f.session, loading).then(done);
    await vi.advanceTimersByTimeAsync(RESTART_WAIT_MS);
    expect(f.rehandshake).toHaveBeenCalledOnce();
    expect(loading).toHaveBeenCalledOnce();
    expect(done).not.toHaveBeenCalled();
    f.progress.value = {
      phase: "configured",
      received: {
        config: 8,
        modules: 10,
        channels: 8,
        nodes: 1,
        myInfo: true,
        metadata: true,
      },
    };
    await pending;
    expect(done).toHaveBeenCalledOnce();
  });

  it("reports that the write needs verification if the node never returns", async () => {
    vi.useFakeTimers();
    const f = fixture();
    const result = refreshAfterSave(f.session, vi.fn()).catch(
      (error: Error) => error,
    );
    await vi.advanceTimersByTimeAsync(RESTART_WAIT_MS + RECONNECT_WAIT_MS);
    expect(await result).toEqual(
      expect.objectContaining({
        message: expect.stringContaining("Settings were sent"),
      }),
    );
  });
});
