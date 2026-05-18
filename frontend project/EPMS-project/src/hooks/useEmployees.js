import { useState, useEffect, useCallback } from 'react'
import { 
  fetchEmployees, 
  createEmployee, 
  updateEmployeeAPI, 
  deleteEmployeeAPI 
} from '../api/employeeAPI'

export const useEmployees = () => {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchEmployees()
      setEmployees(res.data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    const initialize = async () => {
      // This check ensures we don't update state if the user 
      // leaves the page before the API responds
      if (isMounted) {
        await load()
      }
    }

    initialize()

    return () => {
      isMounted = false
    }
  }, [load])

  const addEmployee = async (data) => {
    const res = await createEmployee(data)
    await load()
    return res.data
  }

  const editEmployee = async (id, data) => {
    const res = await updateEmployeeAPI(id, data)
    await load()
    return res.data
  }

  const removeEmployee = async (id) => {
    await deleteEmployeeAPI(id)
    // Update local state immediately so the user sees the deletion instantly
    setEmployees(prev => prev.filter(e => e._id !== id))
  }

  return { 
    employees, 
    loading, 
    error, 
    addEmployee, 
    editEmployee, 
    removeEmployee, 
    reload: load 
  }
}
