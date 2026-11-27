import { fetchTasks } from "../../services/api.js";
import TaskContext from "./TaskContext";
import { useCallback, useMemo, useState } from "react";
import { useAuth } from "../auth/useAuth.js";

export function TaskContextProvider({ children }) {
  const { token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const getTasks = useCallback(async () => {
    try {
      setError("");

      const data = await fetchTasks({ token });

      if (data) {
        const savedOrder = JSON.parse(
          localStorage.getItem("kanban-task-order") || "[]",
        );

        const orderMap = new Map(savedOrder.map((id, index) => [id, index]));

        const sortedTasks = [...data.tasks].sort((a, b) => {
          const indexA = orderMap.get(a._id) ?? Infinity;
          const indexB = orderMap.get(b._id) ?? Infinity;

          return indexA - indexB;
        });

        setTasks(sortedTasks);
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  const value = useMemo(() => ({
    tasks,
    setTasks,
    isLoading,
    error,
    getTasks,
  }), [tasks, setTasks, isLoading, error, getTasks])

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
}
