import { useState, useEffect, useCallback } from 'react'
import { 
  fetchDeductions, 
  createDeduction, 
  updateDeductionAPI, 
  deleteDeductionAPI 
} from '../api/deductionAPI'

export const useDeductions = () => {
  const [deductions, setDeductions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchDeductions()
      setDeductions(res.data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    const initialize = async () => {
      if (isMounted) {
        await load()
      }
    }

    initialize()

    return () => {
      isMounted = false
    }
  }, [load])

  const addDeduction = async (data) => {
    const res = await createDeduction(data)
    await load()
    return res.data
  }

  const editDeduction = async (id, data) => {
    const res = await updateDeductionAPI(id, data)
    await load()
    return res.data
  }

  const removeDeduction = async (id) => {
    await deleteDeductionAPI(id)
    setDeductions(prev => prev.filter(d => d._id !== id))
  }

  return { 
    deductions, 
    loading, 
    error, 
    addDeduction, 
    editDeduction, 
    removeDeduction, 
    reload: load 
  }
}