import { Link } from "@tanstack/react-router";

const links = [
  ["/messages/direct/0", "Messages"],
  ["/map", "Map"],
  ["/nodes", "Nodes"],
  ["/waypoints", "Waypoints"],
  ["/settings/radio", "Radio settings"],
  ["/settings/device", "Device settings"],
  ["/settings/module", "Module settings"],
  ["/logs", "Serial logs"],
] as const;

export const Sidebar = ({
  navigationMode,
  onNavigateOverride,
  isOverrideActive,
}: {
  navigationMode?: "normal" | "split";
  onNavigateOverride?: (href: string) => void;
  isOverrideActive?: (href: string) => boolean;
}) => (
  <nav aria-label="Haru tools" className="flex flex-col gap-2 p-3">
    {links.map(([href, label]) =>
      navigationMode === "split" ? (
        <button
          key={href}
          type="button"
          className="rounded-control px-3 py-2 text-left hover:bg-raised"
          aria-current={isOverrideActive?.(href) ? "page" : undefined}
          onClick={() => onNavigateOverride?.(href)}
        >
          {label}
        </button>
      ) : (
        <Link
          key={href}
          to={href}
          className="rounded-control px-3 py-2 hover:bg-raised"
        >
          {label}
        </Link>
      ),
    )}
    {navigationMode !== "split" && (
      <>
        <Link to="/split" className="rounded-control px-3 py-2 hover:bg-raised">
          Split view
        </Link>
        <Link
          to="/settings/presets"
          className="rounded-control px-3 py-2 hover:bg-raised"
        >
          Presets
        </Link>
      </>
    )}
  </nav>
);
