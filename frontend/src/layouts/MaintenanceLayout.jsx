import { HiOutlineViewGrid } from "react-icons/hi";
import { FaTools } from "react-icons/fa";
import DashboardLayout from "../components/dashboard/DashboardLayout";

const items = [
  { to: "/maintenance", label: "Overview", icon: HiOutlineViewGrid, end: true },
  { to: "/maintenance/requests", label: "Requests", icon: FaTools },
];

function getUserName() {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    return user?.name || "Maintenance";
  } catch {
    return "Maintenance";
  }
}

export default function MaintenanceLayout() {
  return <DashboardLayout roleLabel="Maintenance" items={items} userName={getUserName()} />;
}
