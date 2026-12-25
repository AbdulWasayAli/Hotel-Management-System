import { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
  HiOutlineSparkles,
  HiOutlineClock,
  HiOutlineCheckCircle,
} from "react-icons/hi";

import PageHeader from "../../components/dashboard/PageHeader";
import StatCard from "../../components/dashboard/StatCard";
import Card, {
  Th,
  Td,
  Tr,
  TableWrap,
} from "../../components/dashboard/Card";
import Badge from "../../components/common/Badge";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

export default function HousekeepingDashboard() {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState("today"); // "today" ya "all"

  // =====================================================
  // FETCH HOUSEKEEPING TASKS
  // =====================================================

  const fetchTasks = async () => {
    try {
      setLoading(true);

      const res = await axios.get(`${API_BASE_URL}/api/housekeeping`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      const result = res.data;
      console.log("API Response:", result);

      let data = [];

      if (Array.isArray(result)) {
        data = result;
      } else if (Array.isArray(result.tasks)) {
        data = result.tasks;
      } else if (Array.isArray(result.data)) {
        data = result.data;
      } else if (Array.isArray(result.housekeeping)) {
        data = result.housekeeping;
      }

      console.log("Parsed Tasks Data:", data);
      setTasks(data);
    } catch (error) {
      console.error("FETCH HOUSEKEEPING ERROR:", error);
      toast.error("Load Failed", error.response?.data?.message || error.message || "Unable to load housekeeping tasks");
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // =====================================================
  // TODAY
  // =====================================================

  const today = new Date().toISOString().split("T")[0];

  // =====================================================
  // FILTERED TASKS (Today vs All Scheduled)
  // =====================================================

  const displayedTasks = useMemo(() => {
    if (filterMode === "all") {
      return tasks;
    }

    return tasks.filter((task) => {
      if (!task.cleaningDate) return true;
      const taskDateStr = String(task.cleaningDate).split("T")[0];
      return taskDateStr === today;
    });
  }, [tasks, filterMode, today]);

  // =====================================================
  // STATS
  // =====================================================

  const pending = useMemo(() => {
    return displayedTasks.filter(
      (task) => task.status?.toLowerCase() === "pending"
    ).length;
  }, [displayedTasks]);

  const inProgress = useMemo(() => {
    return displayedTasks.filter(
      (task) => task.status?.toLowerCase() === "in progress"
    ).length;
  }, [displayedTasks]);

  const completed = useMemo(() => {
    return displayedTasks.filter(
      (task) => task.status?.toLowerCase() === "completed"
    ).length;
  }, [displayedTasks]);

  // =====================================================
  // UPDATE STATUS
  // =====================================================

  const handleStatusChange = async (id, status) => {
    try {
      const res = await axios.put(
        `${API_BASE_URL}/api/housekeeping/` + id,
        { status },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );

      const data = res.data;

      toast.success("Status Updated", "Task status updated successfully!");
      fetchTasks();
    } catch (err) {
      console.error("Status update error:", err);
      toast.error("Update Failed", err.response?.data?.message || err.message || "Failed to update housekeeping status");
    }
  };

  // =====================================================
  // STATUS ACTION BUTTON
  // =====================================================

  const renderStatusAction = (task) => {
    const currentStatus = task.status?.toLowerCase();

    if (currentStatus === "pending") {
      return (
        <button
          onClick={() =>
            handleStatusChange(task._id || task.id, "In Progress")
          }
          className="px-4 py-1.5 text-sm font-medium rounded-lg transition-colors bg-amber-600 text-white hover:bg-amber-700 shadow-sm"
        >
          Start
        </button>
      );
    }

    if (currentStatus === "in progress") {
      return (
        <button
          onClick={() =>
            handleStatusChange(task._id || task.id, "Completed")
          }
          className="px-4 py-1.5 text-sm font-medium rounded-lg transition-colors bg-amber-600 text-white hover:bg-amber-700 shadow-sm"
        >
          Complete
        </button>
      );
    }

    return (
      <span className="text-xs text-stone-light font-medium">Done</span>
    );
  };

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Overview"
          subtitle="Cleaning tasks and room status schedule"
        />

        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading housekeeping tasks...
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Overview"
        subtitle="Cleaning tasks and room status schedule"
      />

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setFilterMode("today")}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors shadow-sm ${
            filterMode === "today"
              ? "bg-amber-600 text-white"
              : "bg-stone-100 text-stone-700 hover:bg-stone-200"
          }`}
        >
          Today's Tasks
        </button>
        <button
          onClick={() => setFilterMode("all")}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors shadow-sm ${
            filterMode === "all"
              ? "bg-amber-600 text-white"
              : "bg-stone-100 text-stone-700 hover:bg-stone-200"
          }`}
        >
          All Scheduled Tasks
        </button>
      </div>

      <div className="grid grid-cols-1 gap-px bg-line sm:grid-cols-3">
        <StatCard
          icon={HiOutlineClock}
          label="Pending"
          value={pending}
          hint="Awaiting start"
          tone="rose"
        />

        <StatCard
          icon={HiOutlineSparkles}
          label="In Progress"
          value={inProgress}
          hint="Currently being cleaned"
          tone="sky"
        />

        <StatCard
          icon={HiOutlineCheckCircle}
          label="Completed"
          value={completed}
          hint="Finished tasks"
          tone="emerald"
        />
      </div>

      <Card title={filterMode === "today" ? "Today's Assigned Tasks" : "All Scheduled Tasks"} className="mt-8">
        <TableWrap>
          <table className="w-full">
            <thead>
              <tr>
                <Th>Room</Th>
                <Th>Date</Th>
                <Th>Time</Th>
                <Th>Priority</Th>
                <Th>Status</Th>
                <Th>Action</Th>
              </tr>
            </thead>

            <tbody>
              {displayedTasks.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-10 text-center text-sm text-stone"
                  >
                    No housekeeping tasks found.
                  </td>
                </tr>
              ) : (
                displayedTasks.map((task) => (
                  <Tr key={task._id || task.id}>
                    <Td className="font-medium">
                      {task.roomNumber ||
                        task.room?.roomNumber ||
                        task.room ||
                        "-"}
                    </Td>

                    <Td className="text-stone">
                      {task.cleaningDate
                        ? new Date(
                            task.cleaningDate
                          ).toLocaleDateString()
                        : "-"}
                    </Td>

                    <Td className="text-stone">
                      {task.cleaningTime || "-"}
                    </Td>

                    <Td>
                      <Badge>
                        {task.priority || "Medium"}
                      </Badge>
                    </Td>

                    <Td>
                      <Badge>
                        {task.status || "Pending"}
                      </Badge>
                    </Td>

                    <Td>{renderStatusAction(task)}</Td>
                  </Tr>
                ))
              )}
            </tbody>
          </table>
        </TableWrap>
      </Card>
    </div>
  );
}