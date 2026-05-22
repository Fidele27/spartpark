import { useState, useEffect, useMemo } from 'react'
import { Pencil, Plus, Trash2, AlertCircle, DollarSign, Calculator, Search, CheckCircle, Clock } from 'lucide-react'
import { useSalary } from '../hooks/useSalary'
import { useEmployees } from '../hooks/useEmployees'
import { useDepartments } from '../hooks/useDepartments'
import { useDeductions } from '../hooks/useDeductions'
import { useToast } from '../context/ToastContext'
import Table from '../components/Table'
import Button from '../components/Button'
import FormInput from '../components/FormInput'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import { formatCurrency } from '../utils/formatCurrency'

const currentMonth = new Date().toISOString().slice(0, 7)

const emptyForm = {
  employee: '',
  department: '',
  telephone: '',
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
  const { addToast } = useToast()

  const [modal, setModal]           = useState(false)
  const [editing, setEditing]       = useState(null)
  const [form, setForm]             = useState(emptyForm)
  const [errors, setErrors]         = useState(emptyErrors)
  const [saving, setSaving]         = useState(false)
  const [selectedDept, setSelectedDept] = useState(null)
  const [employeeDeduction, setEmployeeDeduction] = useState(null)
  const [search, setSearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [duplicateWarning, setDuplicateWarning] = useState('')
  const [deptError, setDeptError] = useState('')

  // Auto-fill department & telephone when employee selection changes
  useEffect(() => {
    if (!form.employee) {
      setForm(prev => ({ ...prev, department: '', telephone: '' }))
      setDeptError('')
      return
    }
    const emp = employees.find(e => e._id === form.employee)
    if (!emp) return
    const deptId = emp.department
      ? (typeof emp.department === 'object' ? emp.department._id : emp.department)
      : ''
    setForm(prev => ({ ...prev, department: deptId, telephone: emp.telephone || '' }))
    setDeptError(emp.department ? '' : 'Employee not assigned to a department.')
  }, [form.employee, employees])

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

  useEffect(() => {
    if (form.employee && form.month) {
      const dup = salaries.find(s => {
        const empId = typeof s.employee === 'object' ? s.employee?._id : s.employee
        return empId === form.employee && s.month === form.month && (!editing || s._id !== editing)
      })
      setDuplicateWarning(dup ? 'Salary record already exists for this employee in the selected month.' : '')
    } else {
      setDuplicateWarning('')
    }
  }, [form.employee, form.month, salaries, editing])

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
    setDuplicateWarning('')
    setDeptError('')
    setSelectedDept(null)
    setEmployeeDeduction(null)
    setModal(true)
  }

  const openEdit = (sal) => {
    setEditing(sal._id)
    setForm({
      employee:   sal.employee?._id  || '',
      department: sal.department?._id || '',
      telephone:  sal.employee?.telephone || '',
      month:      sal.month,
    })
    setErrors(emptyErrors)
    setDuplicateWarning('')
    setDeptError('')
    setModal(true)
  }

  const closeModal = () => {
    setModal(false)
    setErrors(emptyErrors)
    setDuplicateWarning('')
    setDeptError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate(form)
    const hasError = Object.values(errs).some(Boolean)
    if (hasError) { setErrors(errs); return }

    if (duplicateWarning) {
      addToast(duplicateWarning)
      return
    }

    if (deptError) {
      addToast(deptError)
      return
    }

    if (!employeeDeduction) {
      addToast('Please configure deduction for this employee first in the Deductions page.')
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
        addToast('Salary record updated successfully!')
      } else {
        await addSalary(payload)
        addToast('Salary record added successfully!')
      }
      closeModal()
      setForm(emptyForm)
      setEditing(null)
      setSelectedDept(null)
      setEmployeeDeduction(null)
    } catch (err) {
      const msg = err.message || err.response?.data?.message || 'Operation failed'
      if (msg.toLowerCase().includes('already exists')) {
        setDuplicateWarning(msg)
      } else {
        addToast(msg)
      }
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await removeSalary(deleteTarget)
      addToast('Salary record deleted successfully.')
    } catch (err) {
      addToast(err.message || 'Delete failed')
    } finally { setDeleting(false); setDeleteTarget(null) }
  }

  const filtered = useMemo(() => {
    if (!search.trim()) return salaries
    const q = search.toLowerCase()
    return salaries.filter(r => {
      const name = `${r.employee?.firstName || ''} ${r.employee?.lastName || ''}`.toLowerCase()
      return name.includes(q)
    })
  }, [salaries, search])

  const totals = useMemo(() => {
    if (!filtered.length) return null
    return {
      employee: 'TOTAL',
      department: `${filtered.length} records`,
      grossSalary: formatCurrency(filtered.reduce((s, r) => s + (r.grossSalary || 0), 0)),
      deduction: formatCurrency(filtered.reduce((s, r) => s + (r.totalDeduction || 0), 0)),
      netSalary: formatCurrency(filtered.reduce((s, r) => s + (r.netSalary || 0), 0)),
      month: '',
      status: '',
      actions: '',
    }
  }, [filtered])

  const columns = [
    { key: 'employee',    label: 'Employee',     render: r => <span className="font-semibold">{r.employee?.firstName} {r.employee?.lastName}</span> },
    { key: 'telephone',   label: 'Telephone',    render: r => r.employee?.telephone || r.telephone || '—' },
    { key: 'department',  label: 'Department',   render: r => r.department?.departmentName || '—' },
    { key: 'grossSalary', label: 'Base Salary',  render: r => formatCurrency(r.grossSalary) },
    { key: 'deduction',   label: 'Deductions',   render: r => <span className="font-medium text-green-800">{formatCurrency(r.totalDeduction)}</span> },
    { key: 'netSalary',   label: 'Net Salary',   render: r => <span className="badge-green-light font-bold">{formatCurrency(r.netSalary)}</span> },
    { key: 'month',       label: 'Month' },
    { key: 'status',      label: 'Status',       render: r => r.netSalary > 0
      ? <span className="flex items-center gap-1.5 text-green-700 font-medium text-xs"><CheckCircle size={14} /> Paid</span>
      : <span className="flex items-center gap-1.5 text-amber-600 font-medium text-xs"><Clock size={14} /> Pending</span>
    },
    { key: 'actions',     label: 'Actions',      render: r => (
      <div className="flex gap-1.5">
        <button onClick={() => openEdit(r)} className="p-1.5 rounded-md text-green-600 hover:bg-green-50 transition-all" title="Edit">
          <Pencil size={16} />
        </button>
        <button onClick={() => setDeleteTarget(r._id)} className="p-1.5 rounded-md text-green-800 hover:bg-green-50 transition-all" title="Delete">
          <Trash2 size={16} />
        </button>
      </div>
    )},
  ]

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <div>
          <h1 className="page-title">Salary Management</h1>
          <p className="page-subtitle">{filtered.length} salary records{search && ` (filtered from ${salaries.length})`}</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={openAdd} className="w-full sm:w-auto">
          Add Salary
        </Button>
      </div>

      <div className="card p-4 mb-4">
        <div className="relative max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by employee name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-9 text-sm"
          />
        </div>
      </div>

      <div className="card p-4 sm:p-5 mb-6 bg-green-50 border-green-200">
        <h3 className="text-sm font-bold text-green-800 flex items-center gap-2 mb-2">
          <Calculator size={16} />
          Payroll Calculation Guide
        </h3>
        <p className="text-xs text-green-700 leading-relaxed">
          <strong>Formula:</strong> Base Salary (from Department) — Total Deductions (Tax + Insurance + Pension + Loan + Other) = <strong>Net Salary</strong>.
          Each employee must have a configured deduction record before generating salary.
        </p>
      </div>

      <Table
        columns={columns}
        data={filtered}
        loading={loading}
        emptyMessage="No salary records yet."
        totalsRow={totals}
        searchable={false}
      />

      <Modal isOpen={modal} title={editing ? 'Update Salary' : 'Add Salary Record'} onClose={closeModal}>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Employee *
            </label>
            <select
              className={`input-field ${errors.employee ? 'border-green-700 focus:ring-green-700' : ''}`}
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
            {errors.employee && <span className="text-xs text-green-700 font-medium">{errors.employee}</span>}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Department *
            </label>
            <input
              type="text"
              className="input-field bg-slate-50 cursor-not-allowed"
              value={
                form.department
                  ? departments.find(d => d._id === form.department)?.departmentName || 'Unknown'
                  : ''
              }
              readOnly
              placeholder="Select an employee first"
            />
            {errors.department && <span className="text-xs text-green-700 font-medium">{errors.department}</span>}
            {deptError && <span className="text-xs text-red-600 font-medium">{deptError}</span>}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Telephone
            </label>
            <input
              type="text"
              className="input-field bg-slate-50 cursor-not-allowed"
              value={form.telephone || ''}
              readOnly
              placeholder="Select an employee first"
            />
          </div>

          {selectedDept && (
            <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-sm">
              <p className="font-semibold text-green-700 mb-1 flex items-center gap-1.5">
                <DollarSign size={14} /> Department Salary Structure
              </p>
              <div className="flex justify-between">
                <span className="text-green-600">Gross Salary:</span>
                <span className="font-bold text-green-800">{formatCurrency(selectedDept.grossSalary)}</span>
              </div>
            </div>
          )}

          {form.employee && (
            employeeDeduction ? (
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm">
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
                    <span className="font-bold text-green-800">{formatCurrency(employeeDeduction.totalDeduction)}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-green-50 border border-green-400 rounded-xl px-4 py-3 flex items-start gap-2">
                <AlertCircle size={18} className="text-green-700 mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-green-900">No deduction configured</p>
                  <p className="text-green-700 text-xs mt-1">
                    Please configure deduction for this employee in the Deductions page before creating salary record.
                  </p>
                </div>
              </div>
            )
          )}

          <FormInput
            label="Month *"
            type="month"
            value={form.month}
            max={currentMonth}
            error={errors.month}
            onChange={e => set('month', e.target.value)}
          />

          {duplicateWarning && (
            <div className="bg-green-800 border border-green-900 rounded-xl px-4 py-3 flex items-start gap-2">
              <AlertCircle size={18} className="text-white mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-semibold text-white">{duplicateWarning}</p>
              </div>
            </div>
          )}

          {selectedDept && employeeDeduction && (
            <div className={`rounded-xl px-4 py-3 flex justify-between items-center border ${
              netNegative
                ? 'bg-green-100 border-green-700'
                : 'bg-green-50 border-green-300'
            }`}>
              <span className={`text-sm font-medium ${netNegative ? 'text-green-900' : 'text-green-700'}`}>
                {netNegative ? 'Net Salary is negative — adjust deduction' : 'Net Salary (auto-calculated)'}
              </span>
              <span className={`font-black text-lg ${netNegative ? 'text-green-900' : 'text-green-800'}`}>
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
              disabled={netNegative || !employeeDeduction || !!duplicateWarning || !!deptError}
            >
              {editing ? 'Update' : 'Save Salary'}
            </Button>
            <Button variant="secondary" type="button" onClick={closeModal} className="flex-1">
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Salary Record"
        message="Are you sure you want to delete this record? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  )
}
