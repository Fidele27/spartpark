import { useState, useEffect, useCallback } from 'react';
import { 
  fetchSalaries, 
  createSalary, 
  updateSalaryAPI, 
  deleteSalaryAPI, 
  fetchPayroll 
} from '../api/salaryAPI';

export const useSalary = () => {
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Keep load stable with useCallback
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchSalaries();
      setSalaries(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Run load on mount
  useEffect(() => {
    let isMounted = true; // Prevents updating state if component unmounts during fetch

    const performLoad = async () => {
      if (isMounted) {
        await load();
      }
    };

    performLoad();

    return () => {
      isMounted = false; // Cleanup
    };
  }, [load]);

  const addSalary = async (data) => {
    const res = await createSalary(data);
    await load(); // Refresh the list
    return res.data;
  };

  const editSalary = async (id, data) => {
    const res = await updateSalaryAPI(id, data);
    await load(); // Refresh the list
    return res.data;
  };

  const removeSalary = async (id) => {
    await deleteSalaryAPI(id);
    // Optimistic UI update: remove from local state immediately
    setSalaries(prev => prev.filter(s => s._id !== id));
  };

  const getPayroll = async (month) => {
    const res = await fetchPayroll(month);
    return res.data;
  };

  return { 
    salaries, 
    loading, 
    error, 
    addSalary, 
    editSalary, 
    removeSalary, 
    getPayroll, 
    reload: load 
  };
};
