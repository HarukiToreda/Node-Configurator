import type { NewConnection } from "@core/stores/deviceStore/types.ts";
import type { ConnectionHandle } from "./browserDevices.ts";

/** Call from the click itself so the browser retains picker user activation. */
export async function connectSelectedSerial<T>(
  connect: (input: NewConnection, handle: ConnectionHandle) => Promise<T>,
  name?: string,
): Promise<T | undefined> {
  let port: SerialPort;
  try {
    port = await navigator.serial.requestPort({});
  } catch (error) {
    if (error instanceof Error && error.name === "NotFoundError") return;
    throw error;
  }
  const { usbVendorId, usbProductId } = port.getInfo();
  return connect(
    {
      type: "serial",
      name:
        name?.trim() ||
        `Serial: ${usbVendorId?.toString(16) ?? "?"}:${usbProductId?.toString(16) ?? "?"}`,
      usbVendorId,
      usbProductId,
    },
    { serialPort: port },
  );
}
