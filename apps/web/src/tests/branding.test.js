import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";

it("serves original Haru branding without legacy Meshtastic icon assets", () => {
  const root = resolve(import.meta.dirname, "../..");
  const html = readFileSync(resolve(root, "index.html"), "utf8");
  expect(html).toContain("haru-icon.svg");
  expect(html).not.toMatch(/favicon\.ico|apple-touch-icon\.png/);
  for (const name of ["favicon.ico", "apple-touch-icon.png", "chirpy.svg"])
    expect(existsSync(resolve(root, "public", name))).toBe(false);
  for (const name of ["haru-icon.svg", "logo.svg"])
    expect(readFileSync(resolve(root, "public", name), "utf8")).toContain(
      "M20 15v34M44 15v34M20 32h24",
    );
  for (const name of [
    "NoRadio/NoRadioScreen.tsx",
    "Onboarding/OnboardingWizard.tsx",
  ])
    expect(
      readFileSync(resolve(root, "src/components", name), "utf8"),
    ).toContain("<HaruMark");
});
