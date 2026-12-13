import { useNewNodeNum } from "@core/hooks/useNewNodeNum";
import type { MeshSession } from "@core/kmp/session.ts";
import { type Device } from "@core/stores";
import { Protobuf } from "@core/protobuf.ts";

/**
 * Feeds a session's events into the web's device store: what the SDK and
 * the session don't keep themselves (waypoints, traceroutes, neighbour
 * info, dialog triggers, the config mirror the settings forms read).
 */
export const subscribeAll = (
  device: Device,
  session: MeshSession,
): (() => void) => {
  const { events } = session;
  const serialDecoder = new TextDecoder();
  const ansiPattern = /\x1B(?:[@-Z\\-_]|\[[0-?]*[ -/]*[@-~])/g;
  let serialBuffer = "";
  let serialBufferTimestamp = new Date();
  let serialBufferFrom: number | undefined;
  let serialBufferChannel: number | undefined;
  let serialLineIndex = 0;

  const sanitizeSerialText = (text: string): string =>
    text.replaceAll("\r\n", "\n").replaceAll("\r", "\n").replaceAll("\0", "");

  const pushSerialLine = (text: string) => {
    const line = text.trimEnd();
    const visibleLine = line.replace(ansiPattern, "").trim();
    if (!visibleLine.length) {
      return;
    }

    device.addSerialLogEntry({
      id: `serial-line-${device.id}-${serialLineIndex++}`,
      timestamp: serialBufferTimestamp,
      source: "serial",
      text: line,
      from: serialBufferFrom,
      channel: serialBufferChannel,
    });
  };

  const appendSerialText = (
    text: string,
    meta: { timestamp: Date; from?: number; channel?: number },
  ) => {
    const sanitized = sanitizeSerialText(text);
    if (!sanitized.length) {
      return;
    }

    if (!serialBuffer.length) {
      serialBufferTimestamp = meta.timestamp;
      serialBufferFrom = meta.from;
      serialBufferChannel = meta.channel;
    }

    serialBuffer += sanitized;

    while (true) {
      const newlineIndex = serialBuffer.indexOf("\n");
      if (newlineIndex === -1) {
        break;
      }

      pushSerialLine(serialBuffer.slice(0, newlineIndex));
      serialBuffer = serialBuffer.slice(newlineIndex + 1);
      serialBufferTimestamp = meta.timestamp;
      serialBufferFrom = meta.from;
      serialBufferChannel = meta.channel;
    }
  };

  const flushSerialBuffer = () => {
    if (!serialBuffer.length) {
      return;
    }

    pushSerialLine(serialBuffer);
    serialBuffer = "";
  };

  const unsubscribes = [
    events.onDeviceDebugLog.subscribe((bytes) =>
      appendSerialText(serialDecoder.decode(bytes, { stream: true }), {
        timestamp: new Date(),
      }),
    ),
    events.onMeshPacket.subscribe((packet) => {
      if (
        packet.payloadVariant.case !== "decoded" ||
        packet.payloadVariant.value.portnum !==
          Protobuf.Portnums.PortNum.SERIAL_APP
      )
        return;
      appendSerialText(
        serialDecoder.decode(packet.payloadVariant.value.payload, {
          stream: true,
        }),
        { timestamp: new Date(), from: packet.from, channel: packet.channel },
      );
    }),
    events.onLogRecord.subscribe((record) =>
      device.addSerialLogEntry({
        id: `log-${device.id}-${serialLineIndex++}`,
        timestamp: new Date(),
        source: "logRecord",
        text: record.message,
        origin: record.source,
        level: record.level,
      }),
    ),
    events.onConnectionState.subscribe((state) => {
      if (state.kind === "disconnected") flushSerialBuffer();
    }),
    events.onDeviceMetadataPacket.subscribe(({ from, data }) => {
      device.addMetadata(from, data);
    }),
    events.onRoutingPacket.subscribe((packet) => {
      if (packet.data.variant.case !== "errorReason") return;
      switch (packet.data.variant.value) {
        case Protobuf.Mesh.Routing_Error.NONE:
          return;
        case Protobuf.Mesh.Routing_Error.NO_CHANNEL:
        case Protobuf.Mesh.Routing_Error.PKI_UNKNOWN_PUBKEY:
          console.error(`Routing Error: ${packet.data.variant.value}`);
          device.setDialogOpen("refreshKeys", true);
          return;
        default:
          console.info(`Routing Error: ${packet.data.variant.value}`);
      }
    }),
    events.onDeviceStatus.subscribe((status) => {
      device.setStatus(status);
    }),
    events.onWaypointPacket.subscribe(({ data, channel, from, rxTime }) => {
      device.addWaypoint(data, channel, from, rxTime);
    }),
    events.onMyNodeInfo.subscribe((info) => {
      useNewNodeNum(device.id, info);
    }),
    events.onChannelPacket.subscribe((channel) => {
      device.addChannel(channel);
    }),
    events.onConfigPacket.subscribe((config) => {
      device.setConfig(config);
    }),
    events.onModuleConfigPacket.subscribe((moduleConfig) => {
      device.setModuleConfig(moduleConfig);
    }),
    events.onTraceRoutePacket.subscribe((packet) => {
      device.addTraceRoute(packet);
    }),
    events.onPendingSettingsChange.subscribe((pending) => {
      device.setPendingSettingsChanges(pending);
    }),
    events.onClientNotificationPacket.subscribe((notification) => {
      device.addClientNotification(notification);
      device.setDialogOpen("clientNotification", true);
    }),
    events.onNeighborInfoPacket.subscribe((packet) => {
      device.addNeighborInfo(packet.from, packet.data);
    }),
  ];
  return () => {
    flushSerialBuffer();
    for (const off of unsubscribes) off();
  };
};
