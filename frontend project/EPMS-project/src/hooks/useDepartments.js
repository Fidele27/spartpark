import { useState, useEffect, useCallback } from 'react'
import { 
  fetchDepartments, 
  createDepartment, 
  updateDepartmentAPI, 
  deleteDepartmentAPI 
} from '../api/departmentAPI'

export const useDepartments = () => {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Memoize load so it doesn't change on every render
  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchDepartments()
      setDepartments(res.data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // Handle the initial fetch safely
  useEffect(() => {
    let isMounted = true

    const initialize = async () => {
      if (isMounted) {
        await load()
      }
    }

    initialize()

    // Cleanup function to prevent state updates on unmounted components
    return () => {
      isMounted = false
    }
  }, [load])

  const addDepartment = async (data) => {
    const res = await createDepartment(data)
    await load()
    return res.data
  }

  const editDepartment = async (id, data) => {
    const res = await updateDepartmentAPI(id, data)
    await load()
    return res.data
  }

  const removeDepartment = async (id) => {
    await deleteDepartmentAPI(id)
    // Optimistic UI update: Remove the item from state immediately
    setDepartments(prev => prev.filter(d => d._id !== id))
  }

  return { 
    departments, 
    loading, 
    error, 
    addDepartment, 
    editDepartment, 
    removeDepartment, 
    reload: load 
  }
}
