import { MdOutlineRoomService, MdOutlineLocalParking } from "react-icons/md";
import { TbWifi, TbToolsKitchen2 } from "react-icons/tb";
import { IoKeyOutline } from "react-icons/io5";
import { LuWaves } from "react-icons/lu";

const icons = {
  concierge: MdOutlineRoomService,
  wifi: TbWifi,
  key: IoKeyOutline,
  breakfast: TbToolsKitchen2,
  pool: LuWaves,
  parking: MdOutlineLocalParking,
};

export default function FacilityIcon({ name, className = "" }) {
  const Icon = icons[name] || MdOutlineRoomService;
  return <Icon className={className} />;
}
