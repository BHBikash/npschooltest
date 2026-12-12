import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

// Loads a list from the backend and keeps it in state.
//   const { items, loading, reload } = useApiList("/notices");
// Call reload() after adding, editing or deleting something to refresh the list.
export const useApiList = (endpoint) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    setLoading(true);
    return api
      .get(endpoint)
      .then((res) => setItems(res.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [endpoint]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { items, loading, reload };
};
