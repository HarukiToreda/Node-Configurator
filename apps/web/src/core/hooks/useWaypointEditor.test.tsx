import { create } from "@bufbuild/protobuf";
import { Protobuf } from "@core/protobuf.ts";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useWaypointEditor } from "./useWaypointEditor.tsx";

const env = vi.hoisted(() => ({
  send: vi.fn(),
  add: vi.fn(),
  overlay: vi.fn(),
}));
vi.mock("@core/stores", () => ({
  useDevice: () => ({
    addWaypoint: env.add,
    setWaypointDisplayOverride: env.overlay,
  }),
}));
vi.mock("@core/kmp/hooks", () => ({
  useActiveClient: () => ({ sendWaypoint: env.send, myNodeNum: 123 }),
  useChannels: () => [],
}));
vi.mock("@core/hooks/useToast.ts", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));
vi.mock("@components/Dialog/WaypointDialog.tsx", () => ({
  WaypointDialog: () => null,
}));

beforeEach(() => {
  vi.clearAllMocks();
});

describe("waypoint edits with the current SDK", () => {
  it("does not store a failed send as a successful edit", async () => {
    env.send.mockResolvedValue({ ok: false, reason: "no-route" });
    const { result } = renderHook(useWaypointEditor);
    act(() => result.current.create(-74, 40));
    const waypoint = create(Protobuf.Mesh.WaypointSchema, {
      id: 1,
      name: "Test",
    });
    await expect(
      result.current.dialog!.props.onSubmit(waypoint, 0),
    ).rejects.toThrow("no-route");
    expect(env.add).not.toHaveBeenCalled();
    expect(env.overlay).not.toHaveBeenCalled();
    expect(result.current.dialog).not.toBeNull();
  });

  it("stores the waypoint and its geofence only after the node accepts it", async () => {
    env.send.mockResolvedValue({ ok: true });
    const { result } = renderHook(useWaypointEditor);
    act(() => result.current.create(-74, 40));
    const waypoint = create(Protobuf.Mesh.WaypointSchema, {
      id: 2,
      geofenceRadius: 100,
    });
    await act(async () => {
      await result.current.dialog!.props.onSubmit(waypoint, 1, waypoint);
    });
    expect(env.add).toHaveBeenCalledWith(waypoint, 1, 123, expect.any(Date));
    expect(env.overlay).toHaveBeenCalledWith(
      2,
      waypoint,
      1,
      123,
      expect.any(Date),
    );
    expect(result.current.dialog).toBeNull();
  });
});
