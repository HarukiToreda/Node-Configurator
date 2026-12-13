import channels from "../public/i18n/locales/en/channels.json";
import connections from "../public/i18n/locales/en/connections.json";
import commandPalette from "../public/i18n/locales/en/commandPalette.json";
import common from "../public/i18n/locales/en/common.json";
import config from "../public/i18n/locales/en/config.json";
import moduleConfig from "../public/i18n/locales/en/moduleConfig.json";
import dialog from "../public/i18n/locales/en/dialog.json";
import messages from "../public/i18n/locales/en/messages.json";
import nodes from "../public/i18n/locales/en/nodes.json";
import onboarding from "../public/i18n/locales/en/onboarding.json";
import ui from "../public/i18n/locales/en/ui.json";
import map from "../public/i18n/locales/en/map.json";

// The fallback catalog ships with the matching UI bundle. A stale browser/CDN
// JSON cache or a failed translation request must never turn labels into keys.
export const englishResources = {
  channels,
  connections,
  commandPalette,
  common,
  config,
  moduleConfig,
  dialog,
  messages,
  nodes,
  onboarding,
  ui,
  map,
};

export function translationLoadPath(baseUrl: string, revision: string): string {
  return `${baseUrl}i18n/locales/{{lng}}/{{ns}}.json?v=${encodeURIComponent(revision)}`;
}
