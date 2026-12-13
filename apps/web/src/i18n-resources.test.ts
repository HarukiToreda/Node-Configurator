import { createInstance } from "i18next";
import { describe, expect, it } from "vitest";
import { englishResources, translationLoadPath } from "./i18n-resources.ts";

describe("bundled translation fallback", () => {
  it("contains Messages and readable settings labels without an HTTP request", async () => {
    const i18n = createInstance();
    await i18n.init({
      lng: "en-US",
      fallbackLng: "en",
      resources: { en: englishResources },
      ns: Object.keys(englishResources),
      fallbackNS: ["common", "ui", "dialog"],
    });
    expect(i18n.t("sidebar.title", { ns: "messages" })).toBe("Messages");
    expect(i18n.t("page.title", { ns: "config" })).toBe("Settings");
    for (const key of [
      "cannedMessage.messages.loading",
      "cannedMessage.messages.unavailable",
      "externalNotification.ringtone.loading",
      "externalNotification.ringtone.unavailable",
    ]) {
      expect(i18n.t(key, { ns: "moduleConfig" })).not.toBe(key);
    }
  });

  it("versions remote language requests with the matching build revision", () => {
    expect(translationLoadPath("/Node-Configurator/", "abc123")).toBe(
      "/Node-Configurator/i18n/locales/{{lng}}/{{ns}}.json?v=abc123",
    );
    expect(translationLoadPath("/", "next-release")).not.toBe(
      translationLoadPath("/", "old-release"),
    );
  });
});
