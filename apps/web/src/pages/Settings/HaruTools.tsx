import { Sidebar } from "@components/Sidebar.tsx";
export const HaruTools = () => (
  <div className="flex flex-col gap-3">
    <p>
      Your Haru Client tools use the connected node and share the current
      settings draft.
    </p>
    <Sidebar />
  </div>
);
