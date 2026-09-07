import {
  HiOutlineViewGrid,
  HiOutlinePlusCircle,
  HiOutlineUser,
  HiOutlineCash,
  HiOutlineChatAlt2,
} from "react-icons/hi";
import DashboardLayout from "../components/dashboard/DashboardLayout";

const items = [
  { to: "/guest", label: "Overview", icon: HiOutlineViewGrid, end: true },
  { to: "/guest/book", label: "Book a Room", icon: HiOutlinePlusCircle },
  { to: "/guest/profile", label: "My Profile", icon: HiOutlineUser },
  { to: "/guest/bills", label: "My Bills", icon: HiOutlineCash },
  { to: "/guest/services", label: "Services & Feedback", icon: HiOutlineChatAlt2 },
];

function getUserName() {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    return user?.name || "Guest";
  } catch {
    return "Guest";
  }
}

export default function GuestLayout() {
  return <DashboardLayout roleLabel="Guest" items={items} userName={getUserName()} />;
}
