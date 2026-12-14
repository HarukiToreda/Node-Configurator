import { afterEach, describe, expect, it, vi } from "vitest";
import { connectSelectedSerial } from "./connectSelectedSerial.ts";

const original = Object.getOwnPropertyDescriptor(navigator, "serial");
afterEach(() => {
  if (original) Object.defineProperty(navigator, "serial", original);
  else Reflect.deleteProperty(navigator, "serial");
});
const picker = (requestPort: ReturnType<typeof vi.fn>) =>
  Object.defineProperty(navigator, "serial", {
    configurable: true,
    value: { requestPort },
  });

describe("direct Serial connection", () => {
  it("opens the picker synchronously and connects the selected port without another action", async () => {
    const port = {
      getInfo: () => ({ usbVendorId: 0x303a, usbProductId: 0x1001 }),
    };
    const requestPort = vi.fn(async () => port);
    picker(requestPort);
    const connect = vi.fn(async () => "connected");
    const pending = connectSelectedSerial(connect);
    expect(requestPort).toHaveBeenCalledOnce();
    expect(await pending).toBe("connected");
    expect(connect).toHaveBeenCalledExactlyOnceWith(
      {
        type: "serial",
        name: "Serial: 303a:1001",
        usbVendorId: 0x303a,
        usbProductId: 0x1001,
      },
      { serialPort: port },
    );
  });
  it("creates no connection when the picker is cancelled", async () => {
    picker(
      vi.fn(async () => {
        throw new DOMException("Cancelled", "NotFoundError");
      }),
    );
    const connect = vi.fn();
    await expect(connectSelectedSerial(connect)).resolves.toBeUndefined();
    expect(connect).not.toHaveBeenCalled();
  });
  it("propagates permission errors without starting a connection", async () => {
    const error = new DOMException("Blocked", "SecurityError");
    picker(
      vi.fn(async () => {
        throw error;
      }),
    );
    const connect = vi.fn();
    await expect(connectSelectedSerial(connect)).rejects.toBe(error);
    expect(connect).not.toHaveBeenCalled();
  });
});
