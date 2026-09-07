import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import ScrollToTop from "../common/ScrollToTop";

export default function DashboardLayout({ roleLabel, items, userName }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar
        roleLabel={roleLabel}
        items={items}
        userName={userName}
        open={open}
        onClose={() => setOpen(false)}
      />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Topbar
          roleLabel={roleLabel}
          userName={userName}
          onMenuClick={() => setOpen(true)}
        />
        <main className="flex-1 px-6 py-10 lg:px-10">
          <Outlet />
        </main>
      </div>
      <ScrollToTop />
    </div>
  );
}
