import { useState, useMemo } from 'react'
import { Plus, Pencil, Trash2, DollarSign, Search } from 'lucide-react'
import { useDeductions } from '../hooks/useDeductions'
import { useEmployees } from '../hooks/useEmployees'
import { useDepartments } from '../hooks/useDepartments'
import { useToast } from '../context/ToastContext'
import Table from '../components/Table'
import Button from '../components/Button'
import FormInput from '../components/FormInput'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import { formatCurrency } from '../utils/formatCurrency'

const emptyForm = {
  employee: '', department: '',
  tax: '0', insurance: '0', pension: '0', loan: '0', other: '0',
}
const emptyErrors = {
  employee: '', department: '',
  tax: '', insurance: '', pension: '', loan: '', other: '',
}

function validateNum(label, val) {
  if (val === '' || val === null || val === undefined) return ''
  const n = Number(val)
  if (isNaN(n) || n < 0) return `${label} must be 0 or more`
  return ''
}

function validate(form) {
  const e = { ...emptyErrors }
  if (!form.employee)   e.employee   = 'Please select an employee'
  if (!form.department) e.department = 'Please select a department'
  e.tax       = validateNum('Tax',       form.tax)
  e.insurance = validateNum('Insurance', form.insurance)
  e.pension   = validateNum('Pension',   form.pension)
  e.loan      = validateNum('Loan',      form.loan)
  e.other     = validateNum('Other',     form.other)
  return e
}

function calcTotal(form) {
  return (Number(form.tax) || 0) + (Number(form.insurance) || 0) +
         (Number(form.pension) || 0) + (Number(form.loan) || 0) + (Number(form.other) || 0)
}

export default function Deductions() {
  const { deductions, loading, addDeduction, editDeduction, removeDeduction } = useDeductions()
  const { employees }   = useEmployees()
  const { departments } = useDepartments()
  const { addToast } = useToast()

  const [modal, setModal]     = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm]       = useState(emptyForm)
  const [errors, setErrors]   = useState(emptyErrors)
  const [saving, setSaving]   = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => ({ ...e, [k]: '' }))
  }

  const [searchText, setSearchText] = useState('')

  const handleEmployeeChange = (empId) => {
    set('employee', empId)
    if (empId) {
      const emp = employees.find(e => e._id === empId)
      if (emp?.department) {
        const deptId = typeof emp.department === 'object' ? emp.department._id : emp.department
        setForm(f => ({ ...f, employee: empId, department: deptId }))
        setErrors(e => ({ ...e, employee: '', department: '' }))
      }
    }
  }

  const openAdd = () => {
    setEditing(null)
    setForm(emptyForm)
    setErrors(emptyErrors)
    setModal(true)
  }

  const openEdit = (d) => {
    setEditing(d._id)
    setForm({
      employee:   d.employee?._id  || '',
      department: d.department?._id || '',
      tax:        String(d.tax       ?? 0),
      insurance:  String(d.insurance ?? 0),
      pension:    String(d.pension   ?? 0),
      loan:       String(d.loan      ?? 0),
      other:      String(d.other     ?? 0),
    })
    setErrors(emptyErrors)
    setModal(true)
  }

  const closeModal = () => {
    setModal(false)
    setErrors(emptyErrors)
    setEditing(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate(form)
    if (Object.values(errs).some(Boolean)) { setErrors(errs); return }

    const dept = departments.find(x => x._id === form.department)
    const total = calcTotal(form)
    if (dept && total > dept.grossSalary) {
      setErrors(prev => ({
        ...prev,
        other: `Total deduction (${formatCurrency(total)}) exceeds gross salary (${formatCurrency(dept.grossSalary)})`
      }))
      return
    }

    setSaving(true)
    const payload = {
      employee:   form.employee,
      department: form.department,
      tax:        Number(form.tax)       || 0,
      insurance:  Number(form.insurance) || 0,
      pension:    Number(form.pension)   || 0,
      loan:       Number(form.loan)      || 0,
      other:      Number(form.other)     || 0,
    }
    try {
      if (editing) {
        await editDeduction(editing, payload)
        addToast('Deduction record updated successfully!')
      } else {
        await addDeduction(payload)
        addToast('Deduction record created successfully!')
      }
      closeModal()
    } catch (err) {
      addToast(err.message || 'Operation failed')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await removeDeduction(deleteTarget)
      addToast('Deduction record deleted successfully.')
    } catch (err) {
      addToast(err.message || 'Delete failed')
    } finally { setDeleting(false); setDeleteTarget(null) }
  }

  const employeesWithDeduction = new Set(deductions.map(d =>
    typeof d.employee === 'object' ? d.employee?._id : d.employee
  ))
  const availableEmployees = editing
    ? employees
    : employees.filter(e => !employeesWithDeduction.has(e._id))

  const visibleRows = useMemo(() => {
    if (!searchText.trim()) return deductions
    const q = searchText.toLowerCase()
    return deductions.filter(d => {
      const name = `${d.employee?.firstName || ''} ${d.employee?.lastName || ''}`.toLowerCase()
      return name.includes(q)
    })
  }, [deductions, searchText])

  const totalDeduction = visibleRows.reduce((s, d) => s + (d.totalDeduction || 0), 0)

  const formTotal = calcTotal(form)
  const formDept  = departments.find(x => x._id === form.department)
  const netPreview = formDept ? formDept.grossSalary - formTotal : null
  const netNegative = netPreview !== null && netPreview < 0

  const columns = [
    { key: 'employee',   label: 'Employee',   render: r => (
      <div>
        <p className="font-semibold">{r.employee?.firstName} {r.employee?.lastName}</p>
        <p className="text-xs text-slate-400">{r.employee?.employeeNumber}</p>
      </div>
    )},
    { key: 'department', label: 'Department', render: r => r.department?.departmentName || '—' },
    { key: 'tax',        label: 'Tax',        render: r => formatCurrency(r.tax || 0) },
    { key: 'insurance',  label: 'Insurance',  render: r => formatCurrency(r.insurance || 0) },
    { key: 'pension',    label: 'Pension',    render: r => formatCurrency(r.pension || 0) },
    { key: 'loan',       label: 'Loan',       render: r => formatCurrency(r.loan || 0) },
    { key: 'other',      label: 'Other',      render: r => formatCurrency(r.other || 0) },
    { key: 'total',      label: 'Total Deduction', render: r => (
      <span className="font-bold text-green-800">{formatCurrency(r.totalDeduction || 0)}</span>
    )},
    { key: 'actions',    label: 'Actions',    render: r => (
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
          <h1 className="page-title">Deductions</h1>
          <p className="page-subtitle">{visibleRows.length} deduction records{searchText && ` (filtered from ${deductions.length})`}</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={openAdd} className="w-full sm:w-auto">
          Add Deduction
        </Button>
      </div>

      <div className="card p-4 mb-4">
        <div className="relative max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by employee name..."
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            className="input-field pl-9 text-sm"
          />
        </div>
      </div>

      {(deductions.length > 0 || searchText) && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
          <div className="card p-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Showing</p>
            <p className="text-xl font-black text-slate-800">{visibleRows.length} of {deductions.length}</p>
          </div>
          <div className="card p-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Deductions</p>
            <p className="text-xl font-black text-green-800">{formatCurrency(totalDeduction)}</p>
          </div>
        </div>
      )}

      <Table columns={columns} data={visibleRows} loading={loading} searchable={false} emptyMessage="No deduction records yet." />

      <Modal isOpen={modal} title={editing ? 'Update Deduction' : 'Add Deduction Record'} onClose={closeModal}>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Employee *</label>
            <select
              className={`input-field ${errors.employee ? 'border-green-700 focus:ring-green-700' : ''}`}
              value={form.employee}
              onChange={e => handleEmployeeChange(e.target.value)}
              disabled={!!editing}
            >
              <option value="">Select employee</option>
              {availableEmployees.map(emp => (
                <option key={emp._id} value={emp._id}>
                  {emp.firstName} {emp.lastName} ({emp.employeeNumber})
                </option>
              ))}
            </select>
            {errors.employee && <span className="text-xs text-green-700 font-medium">{errors.employee}</span>}
            {!editing && availableEmployees.length === 0 && (
              <span className="text-xs text-green-700">All employees already have deduction records.</span>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Department *</label>
            <select
              className={`input-field ${errors.department ? 'border-green-700 focus:ring-green-700' : ''}`}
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
            {errors.department && <span className="text-xs text-green-700 font-medium">{errors.department}</span>}
          </div>

          {formDept && (
            <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-2 text-sm flex justify-between items-center">
              <span className="text-green-700 font-medium flex items-center gap-1.5">
                <DollarSign size={14} /> Gross Salary:
              </span>
              <span className="font-bold text-green-800">{formatCurrency(formDept.grossSalary)}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <FormInput label="Tax (RWF)" type="number" min="0" placeholder="0"
              value={form.tax} error={errors.tax}
              onChange={e => set('tax', e.target.value)} />
            <FormInput label="Insurance (RWF)" type="number" min="0" placeholder="0"
              value={form.insurance} error={errors.insurance}
              onChange={e => set('insurance', e.target.value)} />
            <FormInput label="Pension (RWF)" type="number" min="0" placeholder="0"
              value={form.pension} error={errors.pension}
              onChange={e => set('pension', e.target.value)} />
            <FormInput label="Loan (RWF)" type="number" min="0" placeholder="0"
              value={form.loan} error={errors.loan}
              onChange={e => set('loan', e.target.value)} />
            <FormInput label="Other (RWF)" type="number" min="0" placeholder="0"
              value={form.other} error={errors.other}
              onChange={e => set('other', e.target.value)}
              className="col-span-2" />
          </div>

          <div className="space-y-2">
            <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-2 flex justify-between text-sm">
              <span className="text-green-700 font-medium">Total Deduction:</span>
              <span className="font-bold text-green-800">{formatCurrency(formTotal)}</span>
            </div>

            {formDept && (
              <div className={`rounded-xl px-4 py-2 flex justify-between text-sm border ${
                netNegative ? 'bg-green-100 border-green-700' : 'bg-green-50 border-green-300'
              }`}>
                <span className={`font-medium ${netNegative ? 'text-green-900' : 'text-green-700'}`}>
                  {netNegative ? 'Net salary would be negative — adjust deductions' : 'Net Salary after deduction:'}
                </span>
                <span className={`font-black ${netNegative ? 'text-green-900' : 'text-green-800'}`}>
                  {formatCurrency(netPreview)}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button variant="primary" type="submit" loading={saving} disabled={netNegative} className="flex-1">
              {editing ? 'Update' : 'Save'} Deduction
            </Button>
            <Button variant="secondary" type="button" onClick={closeModal} className="flex-1">
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Deduction Record"
        message="Are you sure you want to delete this record? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  )
}
