import { useState } from 'react'
import { Plus, Trash2, Pencil } from 'lucide-react'
import { useEmployees } from '../hooks/useEmployees'
import { useDepartments } from '../hooks/useDepartments'
import { useToast } from '../context/ToastContext'
import Table from '../components/Table'
import Button from '../components/Button'
import FormInput from '../components/FormInput'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import { formatDate } from '../utils/formatDate'
import { GENDERS } from '../utils/constants'

const today = new Date().toISOString().split('T')[0]

const emptyForm = {
  firstName: '', lastName: '', position: '', address: '',
  telephone: '', gender: '', hiredDate: today, department: ''
}

const emptyErrors = {
  firstName: '', lastName: '', position: '',
  telephone: '', gender: '', hiredDate: '', department: ''
}

const LETTERS_ONLY = /^[a-zA-ZÀ-ÿ\s'\-]+$/
const TEXT_ONLY    = /^[a-zA-ZÀ-ÿ0-9\s'\-.,/]+$/
const RW_PHONE     = /^(\+250|0)7[0-9]{8}$/

function validate(form) {
  const e = { ...emptyErrors }

  if (!form.firstName.trim()) {
    e.firstName = 'First name is required'
  } else if (form.firstName.trim().length < 2) {
    e.firstName = 'At least 2 characters'
  } else if (!LETTERS_ONLY.test(form.firstName.trim())) {
    e.firstName = 'First name must contain letters only'
  }

  if (!form.lastName.trim()) {
    e.lastName = 'Last name is required'
  } else if (form.lastName.trim().length < 2) {
    e.lastName = 'At least 2 characters'
  } else if (!LETTERS_ONLY.test(form.lastName.trim())) {
    e.lastName = 'Last name must contain letters only'
  }

  if (!form.position.trim()) {
    e.position = 'Position is required'
  } else if (form.position.trim().length < 2) {
    e.position = 'At least 2 characters'
  } else if (/^\d+$/.test(form.position.trim())) {
    e.position = 'Position cannot be a number'
  } else if (!TEXT_ONLY.test(form.position.trim())) {
    e.position = 'Position must contain letters only'
  }

  if (form.telephone && !RW_PHONE.test(form.telephone)) {
    e.telephone = 'Use Rwandan format: +250788123456 or 0788123456'
  }

  if (!form.gender) e.gender = 'Please select a gender'

  if (!form.hiredDate) {
    e.hiredDate = 'Hired date is required'
  } else if (form.hiredDate > today) {
    e.hiredDate = 'Hired date cannot be in the future'
  }

  if (!form.department) e.department = 'Please select a department'

  return e
}

export default function Employees() {
  const { employees, loading, addEmployee, editEmployee, removeEmployee } = useEmployees()
  const { departments } = useDepartments()
  const { addToast } = useToast()

  const [modal, setModal]   = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm]     = useState(emptyForm)
  const [errors, setErrors] = useState(emptyErrors)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => ({ ...e, [k]: '' }))
  }

  const openModal = () => {
    setEditing(null)
    setForm(emptyForm)
    setErrors(emptyErrors)
    setModal(true)
  }

  const openEdit = (emp) => {
    setEditing(emp._id)
    setForm({
      firstName: emp.firstName,
      lastName: emp.lastName,
      position: emp.position,
      address: emp.address || '',
      telephone: emp.telephone || '',
      gender: emp.gender,
      hiredDate: emp.hiredDate ? emp.hiredDate.split('T')[0] : today,
      department: emp.department?._id || '',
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
    const hasError = Object.values(errs).some(Boolean)
    if (hasError) {
      setErrors(errs)
      return
    }
    setSaving(true)
    try {
      if (editing) {
        await editEmployee(editing, form)
        addToast('Employee updated successfully!')
      } else {
        await addEmployee(form)
        addToast('Employee added successfully!')
      }
      closeModal()
    } catch (err) {
      addToast(err.message || 'Failed to save employee')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await removeEmployee(deleteTarget)
      addToast('Employee deleted successfully.')
    } catch (err) {
      addToast(err.message || 'Delete failed')
    } finally { setDeleting(false); setDeleteTarget(null) }
  }

  const columns = [
    { key: 'employeeNumber', label: '#',         render: r => <span className="badge-green-light font-mono">{r.employeeNumber}</span> },
    { key: 'firstName',      label: 'Full Name',  render: r => <span className="font-semibold">{r.firstName} {r.lastName}</span> },
    { key: 'telephone',      label: 'Telephone',  render: r => r.telephone || '—' },
    { key: 'position',       label: 'Position' },
    { key: 'gender',         label: 'Gender',     render: r => <span className={r.gender === 'Male' ? 'badge-green-dark' : 'badge-green-outline'}>{r.gender}</span> },
    { key: 'department',     label: 'Department', render: r => r.department?.departmentName || '—' },
    { key: 'hiredDate',      label: 'Hired',      render: r => formatDate(r.hiredDate) },
    { key: 'actions',        label: 'Actions',    render: r => (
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
          <h1 className="page-title">Employees</h1>
          <p className="page-subtitle">{employees.length} employees registered</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={openModal} className="w-full sm:w-auto">
          Add Employee
        </Button>
      </div>

      <Table columns={columns} data={employees} loading={loading} emptyMessage="No employees yet." />

      <Modal isOpen={modal} title={editing ? 'Update Employee' : 'Add New Employee'} onClose={closeModal}>
        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <FormInput
            label="First Name *"
            placeholder="e.g. Jean"
            value={form.firstName}
            error={errors.firstName}
            onChange={e => set('firstName', e.target.value)}
          />
          <FormInput
            label="Last Name *"
            placeholder="e.g. Uwimana"
            value={form.lastName}
            error={errors.lastName}
            onChange={e => set('lastName', e.target.value)}
          />
          <FormInput
            label="Position *"
            placeholder="e.g. Software Engineer"
            value={form.position}
            error={errors.position}
            onChange={e => set('position', e.target.value)}
          />
          <FormInput
            label="Telephone"
            placeholder="+250788123456 or 0788123456"
            value={form.telephone}
            error={errors.telephone}
            onChange={e => set('telephone', e.target.value)}
          />
          <FormInput
            label="Address"
            placeholder="e.g. Kigali, Gasabo"
            className="sm:col-span-2"
            value={form.address}
            onChange={e => set('address', e.target.value)}
          />
          <FormInput
            label="Hired Date *"
            type="date"
            max={today}
            value={form.hiredDate}
            error={errors.hiredDate}
            onChange={e => set('hiredDate', e.target.value)}
          />

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Gender *
            </label>
            <select
              className={`input-field ${errors.gender ? 'border-green-700 focus:ring-green-700' : ''}`}
              value={form.gender}
              onChange={e => set('gender', e.target.value)}
            >
              <option value="">Select gender</option>
              {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            {errors.gender && <span className="text-xs text-green-700 font-medium">{errors.gender}</span>}
          </div>

          <div className="flex flex-col gap-1 sm:col-span-2">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Department *
            </label>
            <select
              className={`input-field ${errors.department ? 'border-green-700 focus:ring-green-700' : ''}`}
              value={form.department}
              onChange={e => set('department', e.target.value)}
            >
              <option value="">Select department</option>
              {departments.map(d => (
                <option key={d._id} value={d._id}>{d.departmentName}</option>
              ))}
            </select>
            {errors.department && <span className="text-xs text-green-700 font-medium">{errors.department}</span>}
          </div>

          <div className="sm:col-span-2 flex flex-col sm:flex-row gap-3 pt-2">
            <Button variant="primary" type="submit" loading={saving} className="flex-1">
              {editing ? 'Update' : 'Save'} Employee
            </Button>
            <Button variant="secondary" type="button" onClick={closeModal} className="flex-1">
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Employee"
        message="Are you sure you want to delete this record? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  )
}
