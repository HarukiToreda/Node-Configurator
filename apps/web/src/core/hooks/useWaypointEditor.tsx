import { create } from "@bufbuild/protobuf";
import { WaypointDialog } from "@components/Dialog/WaypointDialog.tsx";
import { waypointNeedsReplacement } from "@components/PageComponents/Map/waypointGeofence.ts";
import { useActiveClient, useChannels } from "@core/kmp/hooks";
import { Protobuf } from "@core/protobuf.ts";
import { useDevice, type WaypointWithMetadata } from "@core/stores";
import { toLngLat } from "@core/utils/geo.ts";
import { useState } from "react";
import { useToast } from "./useToast.ts";

export function useWaypointEditor() {
  const device = useDevice();
  const session = useActiveClient();
  const channels = useChannels();
  const { toast } = useToast();
  const [editing, setEditing] = useState<{
    longitude: number;
    latitude: number;
    waypoint?: WaypointWithMetadata;
  }>();
  const submit = async (
    waypoint: Protobuf.Mesh.Waypoint,
    channel: number,
    display?: Partial<Protobuf.Mesh.Waypoint>,
  ) => {
    if (!session)
      throw new Error("Connect to a node before sending a waypoint.");
    const previous = editing?.waypoint;
    if (
      previous &&
      (previous.metadata.channel !== channel ||
        waypointNeedsReplacement(previous, display))
    ) {
      const result = await session.sendWaypoint(
        create(Protobuf.Mesh.WaypointSchema, { id: previous.id, expire: 1 }),
        "broadcast",
        previous.metadata.channel,
      );
      if (!result.ok)
        throw new Error(result.reason ?? "Could not replace waypoint");
    }
    const result = await session.sendWaypoint(waypoint, "broadcast", channel);
    if (!result.ok) throw new Error(result.reason ?? "Could not send waypoint");
    const at = new Date();
    device.addWaypoint(waypoint, channel, session.myNodeNum, at);
    device.setWaypointDisplayOverride(
      waypoint.id,
      display ?? waypoint,
      channel,
      session.myNodeNum,
      at,
    );
    setEditing(undefined);
  };
  return {
    create: (longitude: number, latitude: number) =>
      setEditing({ longitude, latitude }),
    edit: (waypoint: WaypointWithMetadata) => {
      const [longitude, latitude] = toLngLat(waypoint);
      setEditing({ longitude, latitude, waypoint });
    },
    remove: (waypoint: WaypointWithMetadata) => {
      void device.removeWaypoint(waypoint.id, true).catch((error: unknown) =>
        toast({
          title: "Could not delete waypoint",
          description: error instanceof Error ? error.message : String(error),
        }),
      );
    },
    dialog: editing ? (
      <WaypointDialog
        open
        onOpenChange={(open) => {
          if (!open) setEditing(undefined);
        }}
        latitude={editing.latitude}
        longitude={editing.longitude}
        initialWaypoint={editing.waypoint}
        myNodeNum={session?.myNodeNum}
        channels={channels
          .filter(
            (channel) =>
              channel.role !== Protobuf.Channel.Channel_Role.DISABLED,
          )
          .map((channel) => ({
            index: channel.index,
            label: channel.settings?.name || `Channel ${channel.index}`,
          }))}
        onSubmit={submit}
      />
    ) : null,
  };
}
