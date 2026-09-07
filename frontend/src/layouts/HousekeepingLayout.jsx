import { HiOutlineViewGrid, HiOutlineSparkles, HiOutlineOfficeBuilding } from "react-icons/hi";
import DashboardLayout from "../components/dashboard/DashboardLayout";

const items = [
  { to: "/housekeeping", label: "Overview", icon: HiOutlineViewGrid, end: true },
  { to: "/housekeeping/tasks", label: "Cleaning Tasks", icon: HiOutlineSparkles },
  { to: "/housekeeping/rooms", label: "Room Status", icon: HiOutlineOfficeBuilding },
];

function getUserName() {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    return user?.name || "Housekeeping";
  } catch {
    return "Housekeeping";
  }
}

export default function HousekeepingLayout() {
  return <DashboardLayout roleLabel="Housekeeping" items={items} userName={getUserName()} />;
}
