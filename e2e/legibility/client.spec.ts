import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { AuditRadio, installRadio } from "./radio.ts";

const keySet = new Set<string>();
function collect(value: unknown, prefix = "") {
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    keySet.add(path);
    collect(child, path);
  }
}
for (const file of readdirSync("apps/web/public/i18n/locales/en"))
  collect(
    JSON.parse(
      readFileSync(join("apps/web/public/i18n/locales/en", file), "utf8"),
    ),
  );

const target = (info: TestInfo, path: string) =>
  `${String(info.project.use.baseURL).replace(/\/$/, "")}/${path.replace(/^\//, "")}`;

async function assertLegible(page: Page, label: string) {
  const content = await page.evaluate(() => {
    const visible = (element: Element) => element.getClientRects().length > 0;
    const attributes = [
      ...document.querySelectorAll("[aria-label],input,textarea"),
    ]
      .filter(visible)
      .flatMap((element) => [
        element.getAttribute("aria-label"),
        element.getAttribute("placeholder"),
      ])
      .filter(Boolean);
    return [document.body.innerText, ...attributes].join("\n");
  });
  const words =
    content.match(
      /[A-Za-z][A-Za-z0-9_-]*(?::[A-Za-z][A-Za-z0-9_-]*)?(?:\.[A-Za-z0-9_-]+)+/g,
    ) ?? [];
  const leaked = words.filter(
    (word) =>
      keySet.has(word.replace(/^\w+:/, "")) ||
      /^(?:sidebar|settingsLayout|navigation|formValidation|sections|summary|toast|shell|waypointDialog)\./.test(
        word,
      ),
  );
  expect([...new Set(leaked)], `${label}: translation keys visible`).toEqual(
    [],
  );
  expect(content, `${label}: unresolved values`).not.toMatch(
    /\{\{[^}]+\}\}|\[object Object\]|\bNaN\b|returned an object instead of string/,
  );
  await expect(
    page.getByText("Something went wrong", { exact: true }),
  ).toHaveCount(0);
}

async function connect(page: Page, info: TestInfo, radio: AuditRadio) {
  await installRadio(page, radio);
  page.on("console", (message) => {
    if (message.type() === "error")
      console.log("browser error:", message.text().slice(0, 300));
  });
  await page.goto(target(info, "messages"));
  console.log("Loaded client");
  await page
    .getByRole("button", { name: "Connect a radio", exact: true })
    .click();
  await expect
    .poll(() => page.evaluate(() => (window as any).__haruSerialPickerCalls))
    .toBe(1);
  await expect.poll(() => radio.handshakes).toBeGreaterThan(0);
  await expect(
    page
      .getByRole("button", { name: /Device Meshtastic 600f, Connected/ })
      .first(),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Pick a chat to start", exact: true }),
  ).toBeVisible();
}

test("connected pages, settings, controls, and screenshot layout are legible", async ({
  page,
}, info) => {
  test.setTimeout(180_000);
  const radio = new AuditRadio();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await connect(page, info, radio);
  await assertLegible(page, "Messages");
  const rail = await page
    .getByRole("navigation", { name: "App", exact: true })
    .boundingBox();
  const sidebar = await page
    .getByRole("complementary", { name: "Messages", exact: true })
    .boundingBox();
  expect(rail?.width).toBe(72);
  expect(sidebar?.width).toBe(300);
  expect(sidebar?.x).toBe(72);
  await expect(
    page.getByRole("heading", { name: /^Channels$/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /^Direct messages$/i }),
  ).toBeVisible();
  await page.screenshot({ path: info.outputPath("messages-desktop.png") });
  if (process.env.HARU_LAYOUT_ONLY === "true") return;
  const pages = [
    "messages/broadcast/0",
    "messages/direct/12345",
    "nodes",
    "map",
    "waypoints",
    "logs",
    "split",
    ...[
      "presets",
      "user",
      "lora",
      "channels",
      "security",
      "device",
      "module",
      "administration",
      "backup",
      "firmware",
      "clean-nodes",
      "debug",
      "tools",
      "app",
      "message-filter",
      "about",
      "help",
    ].map((section) => `settings/${section}`),
    ...["position", "power", "network", "display", "bluetooth"].map(
      (tab) => `settings/device?tab=${tab}`,
    ),
    ...[
      "mqtt",
      "serial",
      "externalNotification",
      "storeForward",
      "rangeTest",
      "telemetry",
      "cannedMessage",
      "audio",
      "remoteHardware",
      "neighborInfo",
      "ambientLighting",
      "detectionSensor",
      "paxcounter",
      "tak",
      "meshBeacon",
    ].map((tab) => `settings/module?tab=${tab}`),
  ];
  for (const path of pages)
    await test.step(path, async () => {
      // Internal navigation retains the same real connection and editor.
      await page.evaluate(
        (url) => {
          history.pushState(null, "", url);
          dispatchEvent(new PopStateEvent("popstate"));
        },
        target(info, path),
      );
      await page.waitForTimeout(180);
      await expect(page.locator("main").first()).toBeVisible();
      await assertLegible(page, path);
      if (path === "settings/presets")
        await page
          .getByRole("dialog")
          .getByRole("button", { name: "Close", exact: true })
          .click();
      const combos = page.getByRole("combobox");
      if ((await combos.count()) && path !== "settings/presets") {
        const first = combos.first();
        if (
          (await first.isEnabled()) &&
          (await first.evaluate((element) => element.tagName !== "SELECT"))
        ) {
          await first.click();
          await assertLegible(page, `${path} dropdown`);
          await page.keyboard.press("Escape");
        }
      }
    });
  await page.keyboard.press("Control+k");
  await assertLegible(page, "Command menu");
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of [
    "messages",
    "nodes",
    "settings",
    "settings/presets",
    "settings/device?tab=display",
    "settings/module?tab=telemetry",
  ]) {
    await page.evaluate(
      (url) => {
        history.pushState(null, "", url);
        dispatchEvent(new PopStateEvent("popstate"));
      },
      target(info, path),
    );
    await page.waitForTimeout(150);
    await assertLegible(page, `mobile ${path}`);
    if (path === "settings/presets")
      await page
        .getByRole("dialog")
        .getByRole("button", { name: "Close", exact: true })
        .click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `${path} fits mobile width`,
    ).toBe(true);
  }
  await page.screenshot({ path: info.outputPath("settings-mobile.png") });
  expect(errors).toEqual([]);
});

test("stale or unavailable translation JSON cannot expose sidebar.title", async ({
  page,
}, info) => {
  const radio = new AuditRadio();
  await page.route("**/i18n/locales/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ page: { title: "Old messages" } }),
    }),
  );
  await connect(page, info, radio);
  await expect(
    page.getByRole("heading", { name: "Messages", exact: true }),
  ).toBeVisible();
  await assertLegible(page, "stale translation cache");
});

test("one-click presets set Long Turbo and can be checked on their normal tabs", async ({
  page,
}, info) => {
  test.setTimeout(120_000);
  const radio = new AuditRadio();
  const expectedChannels = structuredClone(radio.channels);
  expectedChannels[0]!.settings!.moduleSettings!.positionPrecision = 19;
  await connect(page, info, radio);
  await page.evaluate(
    (url) => {
      history.pushState(null, "", url);
      dispatchEvent(new PopStateEvent("popstate"));
    },
    target(info, "settings/device?tab=display"),
  );
  await page.getByRole("button", { name: "Presets", exact: true }).click();
  const popup = page.getByRole("dialog", { name: "Apply a preset" });
  await expect(popup).toBeVisible();
  await popup
    .getByRole("combobox", { name: "Preset", exact: true })
    .selectOption("hp");
  await expect(popup.getByRole("checkbox")).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("preset-popup.png") });
  await page.getByRole("button", { name: "Apply preset", exact: true }).click();
  await expect(page.getByText("HP applied", { exact: true })).toBeVisible();
  await expect(popup).toHaveCount(0);
  await expect(page).toHaveURL(/settings\/device\?tab=display$/);
  await page.evaluate(
    (url) => {
      history.pushState(null, "", url);
      dispatchEvent(new PopStateEvent("popstate"));
    },
    target(info, "settings/device?tab=display"),
  );
  await expect(page.getByRole("switch", { name: /bold/i })).toBeChecked();
  // Save and read the same values back from a new serial handshake.
  const previousHandshakes = radio.handshakes;
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect
    .poll(() => radio.handshakes, { timeout: 45_000 })
    .toBeGreaterThan(previousHandshakes);
  console.log("Saved radio sections", radio.writes);
  expect(radio.configs.get("display").screenOnSecs).toBe(60);
  expect(radio.configs.get("display").headingBold).toBe(true);
  expect(radio.configs.get("lora").modemPreset).toBe(PRESET_LONG_TURBO);
  expect(radio.configs.get("lora").txEnabled).toBe(false);
  expect(radio.configs.get("lora").txPower).toBe(12);
  expect(radio.configs.get("lora").ignoreMqtt).toBe(false);
  expect(radio.channelWrites).toBe(1);
  expect(radio.channels).toEqual(expectedChannels);
  expect(radio.channels[0]?.settings?.moduleSettings?.positionPrecision).toBe(
    19,
  );
  await assertLegible(page, "saved preset");
});

// Use the generated modem enum rather than a hard-coded wire number.
import { Config } from "../../packages/protobufs/packages/ts/mod.ts";
const PRESET_LONG_TURBO = Config.Config_LoRaConfig_ModemPreset.LONG_TURBO;

test("reload forgets connections and requires a fresh Serial choice", async ({
  page,
}, info) => {
  const radio = new AuditRadio();
  await connect(page, info, radio);
  const handshakes = radio.handshakes;
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Connect a radio", exact: true }),
  ).toBeVisible();
  await page.waitForTimeout(500);
  expect(radio.handshakes).toBe(handshakes);
  await page
    .getByRole("button", { name: "Connect a radio", exact: true })
    .click();
  await expect
    .poll(() => page.evaluate(() => (window as any).__haruSerialPickerCalls))
    .toBe(1);
  await expect.poll(() => radio.handshakes).toBeGreaterThan(handshakes);
  await expect(
    page
      .getByRole("button", { name: /Device Meshtastic 600f, Connected/ })
      .first(),
  ).toBeVisible();
});

test("cancelled Serial selection stays disconnected; the drawer also connects immediately after selection", async ({
  page,
}, info) => {
  const radio = new AuditRadio();
  await installRadio(page, radio);
  await page.goto(target(info, "messages"));
  await page.evaluate(() => {
    (window as any).__haruCancelSerialPicker = true;
  });
  await page
    .getByRole("button", { name: "Connect a radio", exact: true })
    .click();
  await expect
    .poll(() => page.evaluate(() => (window as any).__haruSerialPickerCalls))
    .toBe(1);
  expect(radio.handshakes).toBe(0);
  await expect(
    page.getByRole("button", { name: "Connect a radio", exact: true }),
  ).toBeEnabled();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "No radio connected", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Other connection types", exact: true })
    .click();
  await expect(page.getByRole("tab", { name: /serial/i })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(
    page.getByRole("button", { name: "Connect", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("textbox", { name: "Name", exact: true }),
  ).toHaveCount(0);
  await page.evaluate(() => {
    (window as any).__haruCancelSerialPicker = false;
  });
  await page.getByRole("button", { name: /select.*port/i }).click();
  await expect.poll(() => radio.handshakes).toBeGreaterThan(0);
  await expect(
    page
      .getByRole("button", { name: /Device Meshtastic 600f, Connected/ })
      .first(),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
