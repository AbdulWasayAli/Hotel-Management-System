import {
  HiOutlineViewGrid,
  HiOutlineCalendar,
  HiOutlineUserGroup,
  HiOutlineCash,
  HiOutlineOfficeBuilding,
  HiOutlineChatAlt2,
} from "react-icons/hi";
import DashboardLayout from "../components/dashboard/DashboardLayout";

const items = [
  { to: "/receptionist", label: "Overview", icon: HiOutlineViewGrid, end: true },
  { to: "/receptionist/reservations", label: "Reservations", icon: HiOutlineCalendar },
  { to: "/receptionist/guests", label: "Guests", icon: HiOutlineUserGroup },
  { to: "/receptionist/billing", label: "Billing", icon: HiOutlineCash },
  { to: "/receptionist/rooms", label: "Rooms", icon: HiOutlineOfficeBuilding },
  { to: "/receptionist/services", label: "Service Requests", icon: HiOutlineChatAlt2 },
];

function getUserName() {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    return user?.name || "Receptionist";
  } catch {
    return "Receptionist";
  }
}

export default function ReceptionistLayout() {
  return <DashboardLayout roleLabel="Receptionist" items={items} userName={getUserName()} />;
}
