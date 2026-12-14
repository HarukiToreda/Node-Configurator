import { HaruMark } from "@components/UI/HaruMark.tsx";
import { connectSelectedSerial } from "@core/connections/connectSelectedSerial.ts";
import { downloadAndroidPreset } from "@core/downloadPreset.ts";
import { presetCatalog } from "@core/presets.ts";
import { Button } from "@components/UI/Button.tsx";
import { EmptyState } from "@components/UI/EmptyState.tsx";
import {
  connectionLabel,
  mostRecentConnection,
} from "@core/connections/status.ts";
import type { Connection } from "@core/stores/deviceStore/types.ts";
import { useDownloadDiagnostics } from "@core/diagnostics/useDownloadDiagnostics.ts";
import { useToast } from "@core/hooks/useToast.ts";
import {
  cookieConsentEnabled,
  openCookieConsent,
} from "@core/utils/cookieConsent.ts";
import { useAppStore, useDeviceStore } from "@core/stores";
import { useConnections } from "@app/pages/Connections/useConnections";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

export interface NoRadioEmptyStateProps {
  /** The saved radio to offer a one-click reconnect to, if any. */
  recent?: Pick<Connection, "id" | "name" | "radioName">;
  /** A reconnect to `recent` is in flight. */
  reconnecting: boolean;
  selectingPort?: boolean;
  onConnect: () => void;
  onOtherConnections?: () => void;
  onReconnect: () => void;
  /** Saves a diagnostics file for a bug report. */
  onDownloadDiagnostics: () => void;
  /** Shown only when the cookie consent banner is part of the build. */
  onOpenCookieConsent?: () => void;
}

/** What the app shows behind the Connections drawer with no radio. */
export function NoRadioEmptyState({
  recent,
  reconnecting,
  selectingPort,
  onConnect,
  onOtherConnections,
  onReconnect,
  onDownloadDiagnostics,
  onOpenCookieConsent,
}: NoRadioEmptyStateProps) {
  const { t } = useTranslation("connections");
  return (
    <main className="flex min-h-full flex-1 items-center justify-center bg-app px-4 py-10 text-primary">
      <EmptyState
        icon={<HaruMark />}
        title={t("noRadio.title")}
        description={t("noRadio.description")}
        headingLevel="h1"
      >
        <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:justify-center">
          {recent ? (
            <Button
              type="button"
              variant="primary"
              size="touch"
              disabled={reconnecting}
              onClick={onReconnect}
            >
              {reconnecting
                ? t("noRadio.connecting", { name: connectionLabel(recent) })
                : t("noRadio.reconnect", { name: connectionLabel(recent) })}
            </Button>
          ) : null}
          <Button
            type="button"
            variant={recent ? "secondary" : "primary"}
            size="touch"
            disabled={selectingPort}
            onClick={onConnect}
          >
            {t("noRadio.connect")}
          </Button>
          {onOtherConnections && (
            <Button
              type="button"
              variant="secondary"
              size="touch"
              onClick={onOtherConnections}
            >
              Other connection types
            </Button>
          )}
        </div>
        <details className="mt-4 text-help">
          <summary className="cursor-pointer">
            Download complete Android presets (.cfg)
          </summary>
          <p className="my-2 text-muted">
            Android controls the imported sections. Apply web presets from the
            Presets pop-up in Settings after connecting.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {presetCatalog.map((preset) => (
              <Button
                key={preset.id}
                variant="secondary"
                onClick={() => downloadAndroidPreset(preset.id)}
              >
                {preset.name}
              </Button>
            ))}
          </div>
        </details>
        {/* After a failed connect this screen is all the app shows, so the
            diagnostics file has to be reachable from here. */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4">
          <Button type="button" variant="link" onClick={onDownloadDiagnostics}>
            {t("diagnostics.download", { ns: "common" })}
          </Button>
          {/* There is no app rail here, and CookieYes's own button is
              hidden, so consent has to be reachable from this screen too. */}
          {onOpenCookieConsent ? (
            <Button type="button" variant="link" onClick={onOpenCookieConsent}>
              {t("shell.cookieSettings", { ns: "ui" })}
            </Button>
          ) : null}
        </div>
      </EmptyState>
    </main>
  );
}

/**
 * The page with no radio connected: offers the radio reached most recently
 * in one click (a granted USB port or paired Bluetooth device reopens
 * without a picker) and opens the Connections drawer for anything else.
 */
export function NoRadioScreen() {
  const { t } = useTranslation("connections");
  const { toast } = useToast();
  const { connect, refreshStatuses, addConnectionAndConnect } =
    useConnections();
  const openConnections = useAppStore((s) => s.openConnections);
  const recent = useDeviceStore((s) =>
    mostRecentConnection(s.savedConnections),
  );
  const [reconnecting, setReconnecting] = useState(false);
  const [selectingPort, setSelectingPort] = useState(false);
  const onConnect = async () => {
    if (selectingPort) return;
    if (!("serial" in navigator)) {
      openConnections("add");
      return;
    }
    setSelectingPort(true);
    try {
      const result = await connectSelectedSerial(addConnectionAndConnect);
      if (result?.status === "error" || result?.status === "disconnected") {
        toast({
          title: t("toasts.failed"),
          description: t("toasts.checkConnection"),
        });
        openConnections();
      }
    } catch (error) {
      toast({
        title: t("toasts.failed"),
        description: error instanceof Error ? error.message : String(error),
      });
    } finally {
      setSelectingPort(false);
    }
  };
  const downloadDiagnostics = useDownloadDiagnostics();

  // Finds the ports and devices the browser already granted, so Reconnect
  // reuses them instead of showing a picker.
  const recentId = recent?.id;
  useEffect(() => {
    if (recentId === undefined) return;
    void refreshStatuses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recentId]);

  const onReconnect = async () => {
    if (!recent) return;
    setReconnecting(true);
    try {
      const ok = await connect(recent.id, { allowPrompt: true });
      if (!ok) {
        toast({
          title: t("toasts.failed"),
          description: t("toasts.checkConnection"),
        });
        // The drawer shows the error and a Retry on the entry.
        openConnections();
      }
    } finally {
      setReconnecting(false);
    }
  };

  return (
    <NoRadioEmptyState
      recent={recent}
      reconnecting={reconnecting}
      selectingPort={selectingPort}
      onConnect={() => void onConnect()}
      onOtherConnections={() => openConnections("add")}
      onReconnect={() => void onReconnect()}
      onDownloadDiagnostics={downloadDiagnostics}
      onOpenCookieConsent={cookieConsentEnabled ? openCookieConsent : undefined}
    />
  );
}
