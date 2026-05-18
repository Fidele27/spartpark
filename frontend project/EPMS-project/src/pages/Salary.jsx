import { useState, useEffect } from 'react'
import { Pencil, Plus, Trash2, AlertCircle } from 'lucide-react'
import { useSalary } from '../hooks/useSalary'
import { useEmployees } from '../hooks/useEmployees'
import { useDepartments } from '../hooks/useDepartments'
import { useDeductions } from '../hooks/useDeductions'
import Table from '../components/Table'
import Button from '../components/Button'
import FormInput from '../components/FormInput'
import Modal from '../components/Modal'
import Alert from '../components/Alert'
import { formatCurrency } from '../utils/formatCurrency'

const currentMonth = new Date().toISOString().slice(0, 7)

const emptyForm = {
  employee: '',
  department: '',
  month: currentMonth,
}

const emptyErrors = {
  employee: '',
  department: '',
  month: '',
}

function validate(form) {
  const e = { ...emptyErrors }

  if (!form.employee)    e.employee   = 'Please select an employee'
  if (!form.department)  e.department = 'Please select a department'

  if (!form.month) {
    e.month = 'Month is required'
  } else if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(form.month)) {
    e.month = 'Use YYYY-MM format (e.g. 2025-05)'
  } else if (form.month > currentMonth) {
    e.month = 'Cannot create salary for a future month'
  }

  return e
}

export default function Salary() {
  const { salaries, loading, addSalary, editSalary, removeSalary } = useSalary()
  const { employees }   = useEmployees()
  const { departments } = useDepartments()
  const { deductions }  = useDeductions()

  const [modal, setModal]           = useState(false)
  const [editing, setEditing]       = useState(null)
  const [form, setForm]             = useState(emptyForm)
  const [errors, setErrors]         = useState(emptyErrors)
  const [alert, setAlert]           = useState({ type: 'success', msg: '' })
  const [saving, setSaving]         = useState(false)
  const [selectedDept, setSelectedDept] = useState(null)
  const [employeeDeduction, setEmployeeDeduction] = useState(null)

  // Sync selected department and employee deduction
  useEffect(() => {
    if (form.department) {
      const dept = departments.find(d => d._id === form.department) || null
      setSelectedDept(dept)
    } else {
      setSelectedDept(null)
    }

    if (form.employee) {
      const empDed = deductions.find(d => 
        (typeof d.employee === 'object' ? d.employee?._id : d.employee) === form.employee
      ) || null
      setEmployeeDeduction(empDed)
    } else {
      setEmployeeDeduction(null)
    }
  }, [form.department, form.employee, departments, deductions])

  const grossSalary = selectedDept ? selectedDept.grossSalary : null
  const deductionNum = employeeDeduction ? employeeDeduction.totalDeduction : 0
  const netPreview   = grossSalary !== null ? grossSalary - deductionNum : null
  const netNegative  = netPreview !== null && netPreview < 0

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => ({ ...e, [k]: '' }))
  }

  const openAdd = () => {
    setEditing(null)
    setForm(emptyForm)
    setErrors(emptyErrors)
    setSelectedDept(null)
    setEmployeeDeduction(null)
    setModal(true)
  }

  const openEdit = (sal) => {
    setEditing(sal._id)
    setForm({
      employee:   sal.employee?._id  || '',
      department: sal.department?._id || '',
      month:      sal.month,
    })
    setErrors(emptyErrors)
    setModal(true)
  }

  const closeModal = () => {
    setModal(false)
    setErrors(emptyErrors)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate(form)
    const hasError = Object.values(errs).some(Boolean)
    if (hasError) { setErrors(errs); return }

    // Check if employee has deduction configured
    if (!employeeDeduction) {
      setAlert({ type: 'error', msg: 'Please configure deduction for this employee first in the Deductions page.' })
      return
    }

    setSaving(true)
    const payload = {
      employee:   form.employee,
      department: form.department,
      month:      form.month,
    }
    try {
      if (editing) {
        await editSalary(editing, payload)
        setAlert({ type: 'success', msg: 'Salary updated!' })
      } else {
        await addSalary(payload)
        setAlert({ type: 'success', msg: 'Salary record added!' })
      }
      closeModal()
      setForm(emptyForm)
      setEditing(null)
      setSelectedDept(null)
      setEmployeeDeduction(null)
    } catch (err) {
      setAlert({ type: 'error', msg: err.message || 'Operation failed' })
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this salary record?')) return
    try {
      await removeSalary(id)
      setAlert({ type: 'success', msg: 'Deleted.' })
    } catch (err) {
      setAlert({ type: 'error', msg: err.message })
    }
  }

  const columns = [
    { key: 'employee',    label: 'Employee',   render: r => <span className="font-semibold">{r.employee?.firstName} {r.employee?.lastName}</span> },
    { key: 'department',  label: 'Department', render: r => r.department?.departmentName || '—' },
    { key: 'grossSalary', label: 'Gross',      render: r => formatCurrency(r.grossSalary) },
    { key: 'deduction',   label: 'Deduction',  render: r => <span className="text-red-500">{formatCurrency(r.totalDeduction)}</span> },
    { key: 'netSalary',   label: 'Net Salary', render: r => <span className="badge-green font-bold">{formatCurrency(r.netSalary)}</span> },
    { key: 'month',       label: 'Month' },
    { key: 'actions',     label: 'Actions',    render: r => (
      <div className="flex gap-2">
        <Button variant="warning" icon={Pencil} onClick={() => openEdit(r)}>Edit</Button>
        <Button variant="danger"  icon={Trash2} onClick={() => handleDelete(r._id)}>Delete</Button>
      </div>
    )},
  ]

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <div>
          <h1 className="page-title">Salary Management</h1>
          <p className="page-subtitle">{salaries.length} salary records</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={openAdd} className="w-full sm:w-auto">
          Add Salary
        </Button>
      </div>

      {alert.msg && (
        <Alert type={alert.type} message={alert.msg} onClose={() => setAlert({ ...alert, msg: '' })} />
      )}

      <Table columns={columns} data={salaries} loading={loading} emptyMessage="No salary records yet." />

      <Modal isOpen={modal} title={editing ? 'Update Salary' : 'Add Salary Record'} onClose={closeModal}>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">

          {/* Employee */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Employee *
            </label>
            <select
              className={`input-field ${errors.employee ? 'border-red-400 focus:ring-red-400' : ''}`}
              value={form.employee}
              onChange={e => set('employee', e.target.value)}
            >
              <option value="">Select employee</option>
              {employees.map(emp => (
                <option key={emp._id} value={emp._id}>
                  {emp.firstName} {emp.lastName} ({emp.employeeNumber})
                </option>
              ))}
            </select>
            {errors.employee && <span className="text-xs text-red-500">{errors.employee}</span>}
          </div>

          {/* Department */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Department *
            </label>
            <select
              className={`input-field ${errors.department ? 'border-red-400 focus:ring-red-400' : ''}`}
              value={form.department}
              onChange={e => set('department', e.target.value)}
            >
              <option value="">Select department</option>
              {departments.map(d => (
                <option key={d._id} value={d._id}>
                  {d.departmentName} — Gross: {formatCurrency(d.grossSalary)}
                </option>
              ))}
            </select>
            {errors.department && <span className="text-xs text-red-500">{errors.department}</span>}
          </div>

          {/* Department salary info card */}
          {selectedDept && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm">
              <p className="font-semibold text-blue-700 mb-1">Department Salary Structure</p>
              <div className="flex justify-between">
                <span className="text-blue-600">Gross Salary:</span>
                <span className="font-bold text-blue-700">{formatCurrency(selectedDept.grossSalary)}</span>
              </div>
            </div>
          )}

          {/* Employee Deduction Info (read-only) */}
          {form.employee && (
            employeeDeduction ? (
              <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm">
                <p className="font-semibold text-slate-700 mb-2">Employee Deduction Breakdown</p>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Tax:</span>
                    <span className="font-medium">{formatCurrency(employeeDeduction.tax || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Insurance:</span>
                    <span className="font-medium">{formatCurrency(employeeDeduction.insurance || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Pension:</span>
                    <span className="font-medium">{formatCurrency(employeeDeduction.pension || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Loan:</span>
                    <span className="font-medium">{formatCurrency(employeeDeduction.loan || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Other:</span>
                    <span className="font-medium">{formatCurrency(employeeDeduction.other || 0)}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-300">
                    <span className="text-slate-700 font-semibold">Total Deduction:</span>
                    <span className="font-bold text-red-600">{formatCurrency(employeeDeduction.totalDeduction)}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-300 rounded-lg px-4 py-3 flex items-start gap-2">
                <AlertCircle size={18} className="text-amber-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-amber-800">No deduction configured</p>
                  <p className="text-amber-700 text-xs mt-1">
                    Please configure deduction for this employee in the Deductions page before creating salary record.
                  </p>
                </div>
              </div>
            )
          )}

          {/* Month */}
          <FormInput
            label="Month *"
            type="month"
            value={form.month}
            max={currentMonth}
            error={errors.month}
            onChange={e => set('month', e.target.value)}
          />

          {/* Net salary preview */}
          {selectedDept && employeeDeduction && (
            <div className={`rounded-lg px-4 py-3 flex justify-between items-center border ${
              netNegative
                ? 'bg-red-50 border-red-300'
                : 'bg-emerald-50 border-emerald-200'
            }`}>
              <span className={`text-sm font-medium ${netNegative ? 'text-red-700' : 'text-emerald-700'}`}>
                {netNegative ? '⚠ Net Salary is negative — adjust deduction' : 'Net Salary (auto-calculated)'}
              </span>
              <span className={`font-black text-lg ${netNegative ? 'text-red-700' : 'text-emerald-700'}`}>
                {formatCurrency(netPreview)}
              </span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              variant="primary"
              type="submit"
              loading={saving}
              className="flex-1"
              disabled={netNegative || !employeeDeduction}
            >
              {editing ? 'Update' : 'Save Salary'}
            </Button>
            <Button variant="secondary" type="button" onClick={closeModal} className="flex-1">
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
