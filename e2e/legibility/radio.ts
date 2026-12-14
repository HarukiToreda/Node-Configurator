import type { Page } from "@playwright/test";
import { create, fromBinary, toBinary } from "@bufbuild/protobuf";
import * as P from "../../packages/protobufs/packages/ts/mod.ts";

const ME = 0x0a0b600f;

/** Browser tests use a protocol-level radio, never a physical serial port. */
export class AuditRadio {
  handshakes = 0;
  writes: string[] = [];
  channelWrites = 0;
  readonly configs = new Map<string, any>();
  readonly modules = new Map<string, any>();
  readonly owner = create(P.Mesh.UserSchema, {
    id: "!0a0b600f",
    longName: "Meshtastic 600f",
    shortName: "600f",
  });
  readonly metadata = create(P.Mesh.DeviceMetadataSchema, {
    firmwareVersion: "2.8.0.abcdef",
    hwModel: P.Mesh.HardwareModel.HELTEC_V3,
    hasWifi: true,
    hasBluetooth: true,
    hasEthernet: true,
    excludedModules: 0,
  });
  readonly channels = [
    create(P.Channel.ChannelSchema, {
      index: 0,
      role: P.Channel.Channel_Role.PRIMARY,
      settings: {
        psk: new Uint8Array([1]),
        moduleSettings: { positionPrecision: 32 },
      },
    }),
  ];

  constructor() {
    for (const field of P.Config.ConfigSchema.fields)
      if (field.fieldKind === "message")
        this.configs.set(field.localName, create(field.message));
    for (const field of P.ModuleConfig.ModuleConfigSchema.fields)
      if (field.fieldKind === "message")
        this.modules.set(field.localName, create(field.message));
    Object.assign(this.configs.get("device"), {
      role: P.Config.Config_DeviceConfig_Role.TAK,
      tzdef: "UTC0",
    });
    Object.assign(this.configs.get("lora"), {
      region: P.Config.Config_LoRaConfig_RegionCode.US,
      usePreset: true,
      modemPreset: P.Config.Config_LoRaConfig_ModemPreset.LONG_FAST,
      txEnabled: false,
      txPower: 12,
      ignoreMqtt: false,
      hopLimit: 5,
      ignoreIncoming: [123],
    });
    Object.assign(this.configs.get("display"), {
      headingBold: true,
      screenOnSecs: 15,
    });
    Object.assign(this.configs.get("bluetooth"), {
      enabled: true,
      fixedPin: 654321,
    });
    Object.assign(this.configs.get("security"), {
      serialEnabled: true,
      debugLogApiEnabled: true,
    });
  }

  private frame(payloadVariant: any): number[] {
    return Array.from(
      toBinary(
        P.Mesh.FromRadioSchema,
        create(P.Mesh.FromRadioSchema, { payloadVariant }),
      ),
    );
  }
  private reply(packet: P.Mesh.MeshPacket, payloadVariant: any): number[] {
    const message = create(P.Admin.AdminMessageSchema, {
      sessionPasskey: new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]),
      payloadVariant,
    });
    return this.frame({
      case: "packet",
      value: create(P.Mesh.MeshPacketSchema, {
        from: ME,
        to: ME,
        id: packet.id + 1,
        payloadVariant: {
          case: "decoded",
          value: {
            portnum: P.Portnums.PortNum.ADMIN_APP,
            requestId: packet.id,
            payload: toBinary(P.Admin.AdminMessageSchema, message),
          },
        },
      }),
    });
  }
  respond(bytes: number[]): number[][] {
    const request = fromBinary(P.Mesh.ToRadioSchema, new Uint8Array(bytes));
    const variant = request.payloadVariant;
    if (variant.case === "wantConfigId") {
      this.handshakes++;
      return [
        this.frame({
          case: "myInfo",
          value: create(P.Mesh.MyNodeInfoSchema, {
            myNodeNum: ME,
            deviceId: new Uint8Array([1, 2, 3, 4]),
          }),
        }),
        this.frame({ case: "metadata", value: this.metadata }),
        this.frame({
          case: "nodeInfo",
          value: create(P.Mesh.NodeInfoSchema, {
            num: ME,
            user: this.owner,
            lastHeard: Math.floor(Date.now() / 1000),
          }),
        }),
        ...[...this.configs].map(([key, value]) =>
          this.frame({
            case: "config",
            value: create(P.Config.ConfigSchema, {
              payloadVariant: { case: key, value } as any,
            }),
          }),
        ),
        ...[...this.modules].map(([key, value]) =>
          this.frame({
            case: "moduleConfig",
            value: create(P.ModuleConfig.ModuleConfigSchema, {
              payloadVariant: { case: key, value } as any,
            }),
          }),
        ),
        ...this.channels.map((value) => this.frame({ case: "channel", value })),
        this.frame({ case: "configCompleteId", value: variant.value }),
      ];
    }
    if (
      variant.case !== "packet" ||
      variant.value.payloadVariant.case !== "decoded"
    )
      return [];
    const packet = variant.value;
    if (
      packet.payloadVariant.case !== "decoded" ||
      packet.payloadVariant.value.portnum !== P.Portnums.PortNum.ADMIN_APP
    )
      return [];
    const admin = fromBinary(
      P.Admin.AdminMessageSchema,
      packet.payloadVariant.value.payload,
    ).payloadVariant;
    if (admin.case === "setChannel") {
      this.channelWrites++;
      this.channels[admin.value.index] = admin.value;
    }
    if (admin.case === "getOwnerRequest")
      return [
        this.reply(packet, { case: "getOwnerResponse", value: this.owner }),
      ];
    if (admin.case === "getDeviceMetadataRequest")
      return [
        this.reply(packet, {
          case: "getDeviceMetadataResponse",
          value: this.metadata,
        }),
      ];
    if (admin.case === "getCannedMessageModuleMessagesRequest")
      return [
        this.reply(packet, {
          case: "getCannedMessageModuleMessagesResponse",
          value: "Hello|Test",
        }),
      ];
    if (admin.case === "getRingtoneRequest")
      return [
        this.reply(packet, {
          case: "getRingtoneResponse",
          value: "Bubble:d=16,o=5,b=140:a6,b6,d7",
        }),
      ];
    if (admin.case === "setConfig" && admin.value.payloadVariant.case) {
      this.writes.push(admin.value.payloadVariant.case);
      this.configs.set(
        admin.value.payloadVariant.case,
        admin.value.payloadVariant.value,
      );
    }
    if (admin.case === "setModuleConfig" && admin.value.payloadVariant.case)
      this.modules.set(
        admin.value.payloadVariant.case,
        admin.value.payloadVariant.value,
      );
    const routing = create(P.Mesh.RoutingSchema, {
      variant: { case: "errorReason", value: P.Mesh.Routing_Error.NONE },
    });
    return [
      this.frame({
        case: "packet",
        value: create(P.Mesh.MeshPacketSchema, {
          from: ME,
          to: ME,
          id: packet.id + 2,
          payloadVariant: {
            case: "decoded",
            value: {
              portnum: P.Portnums.PortNum.ROUTING_APP,
              requestId: packet.id,
              payload: toBinary(P.Mesh.RoutingSchema, routing),
            },
          },
        }),
      }),
    ];
  }
}

export async function installRadio(
  page: Page,
  radio: AuditRadio,
  language = "en",
) {
  await page.exposeFunction("__haruAuditRespond", (bytes: number[]) =>
    radio.respond(bytes),
  );
  await page.addInitScript(
    ({ language }) => {
      localStorage.setItem("meshtastic.welcomeDismissed", "1");
      localStorage.setItem("theme", "dark");
      localStorage.setItem("i18nextLng", language);
      class AuditPort extends EventTarget {
        readable: ReadableStream<Uint8Array> | null = null;
        writable: WritableStream<Uint8Array> | null = null;
        connected = true;
        private input?: ReadableStreamDefaultController<Uint8Array>;
        private bytes: number[] = [];
        getInfo() {
          return { usbVendorId: 0x303a, usbProductId: 0x1001 };
        }
        getSignals() {
          return Promise.resolve({});
        }
        setSignals() {
          return Promise.resolve();
        }
        forget() {
          return Promise.resolve();
        }
        async open() {
          this.bytes = [];
          this.readable = new ReadableStream({
            start: (input) => {
              this.input = input;
            },
          });
          this.writable = new WritableStream({
            write: async (chunk: Uint8Array) => {
              this.bytes.push(...chunk);
              while (this.bytes.length >= 4) {
                if (this.bytes[0] !== 0x94 || this.bytes[1] !== 0xc3) {
                  this.bytes.shift();
                  continue;
                }
                const length = (this.bytes[2]! << 8) | this.bytes[3]!;
                if (this.bytes.length < length + 4) break;
                const payload = this.bytes.splice(0, length + 4).slice(4);
                const replies: number[][] = await (
                  window as any
                ).__haruAuditRespond(payload);
                for (const bytes of replies)
                  this.input?.enqueue(
                    new Uint8Array([
                      0x94,
                      0xc3,
                      bytes.length >> 8,
                      bytes.length & 255,
                      ...bytes,
                    ]),
                  );
              }
            },
          });
        }
        async close() {
          try {
            this.input?.close();
          } catch {}
          this.readable = null;
          this.writable = null;
        }
      }
      const port = new AuditPort();
      const serial = new EventTarget();
      Object.assign(serial, {
        getPorts: async () => [port],
        requestPort: async () => {
          (window as any).__haruSerialPickerCalls =
            ((window as any).__haruSerialPickerCalls ?? 0) + 1;
          if (!navigator.userActivation?.isActive)
            throw new DOMException("Picker requires a click", "SecurityError");
          if ((window as any).__haruCancelSerialPicker)
            throw new DOMException("Cancelled", "NotFoundError");
          return port;
        },
      });
      Object.defineProperty(navigator, "serial", {
        configurable: true,
        value: serial,
      });
    },
    { language },
  );
}
