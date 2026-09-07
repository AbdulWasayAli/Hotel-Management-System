import {
  HiOutlineViewGrid,
  HiOutlineUsers,
  HiOutlineOfficeBuilding,
  HiOutlineCalendar,
  HiOutlineUserGroup,
  HiOutlineCash,
  HiOutlineChatAlt2,
  HiOutlineSparkles,
  HiOutlineCog,
  HiOutlineChartBar,
  HiOutlinePhotograph,
} from "react-icons/hi";
import { FaTools } from "react-icons/fa";
import DashboardLayout from "../components/dashboard/DashboardLayout";

const items = [
  { to: "/admin", label: "Overview", icon: HiOutlineViewGrid, end: true },
  { to: "/admin/staff", label: "Staff", icon: HiOutlineUsers },
  { to: "/admin/rooms", label: "Rooms", icon: HiOutlineOfficeBuilding },
  { to: "/admin/reservations", label: "Reservations", icon: HiOutlineCalendar },
  { to: "/admin/guests", label: "Guests", icon: HiOutlineUserGroup },
  { to: "/admin/billing", label: "Billing", icon: HiOutlineCash },
  { to: "/admin/services", label: "Services & Feedback", icon: HiOutlineChatAlt2 },
  { to: "/admin/housekeeping", label: "Housekeeping", icon: HiOutlineSparkles },
  { to: "/admin/maintenance", label: "Maintenance", icon: FaTools },
  { to: "/admin/gallery", label: "Gallery", icon: HiOutlinePhotograph },
  { to: "/admin/reports", label: "Reports", icon: HiOutlineChartBar },
  { to: "/admin/settings", label: "Settings", icon: HiOutlineCog },
];

function getUserName() {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    return user?.name || "Admin";
  } catch {
    return "Admin";
  }
}

export default function AdminLayout() {
  return <DashboardLayout roleLabel="Admin / Manager" items={items} userName={getUserName()} />;
}
