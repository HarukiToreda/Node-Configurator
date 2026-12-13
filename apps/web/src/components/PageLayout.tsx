import {
  ShellPage,
  type ShellPageProps,
} from "@components/Shell/ShellPage.tsx";
import type { ReactNode } from "react";

/** Haru's tools share the current upstream shell. */
export const PageLayout = ({
  leftBar,
  hideFooter: _hideFooter,
  ...props
}: Omit<ShellPageProps, "sidebar"> & {
  leftBar?: ReactNode;
  hideFooter?: boolean;
}) => <ShellPage {...props} sidebar={leftBar} sidebarLabel="Haru tools" />;
