import { useState } from 'react'
import { Plus, Trash2, Pencil } from 'lucide-react'
import { useEmployees } from '../hooks/useEmployees'
import { useDepartments } from '../hooks/useDepartments'
import Table from '../components/Table'
import Button from '../components/Button'
import FormInput from '../components/FormInput'
import Modal from '../components/Modal'
import Alert from '../components/Alert'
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

// Rwandan phone: +250 or 0 followed by 7 and 8 more digits
const RW_PHONE = /^(\+250|0)7[0-9]{8}$/

function validate(form) {
  const e = { ...emptyErrors }

  if (!form.firstName.trim())               e.firstName  = 'First name is required'
  else if (form.firstName.trim().length < 2) e.firstName  = 'At least 2 characters'

  if (!form.lastName.trim())                e.lastName   = 'Last name is required'
  else if (form.lastName.trim().length < 2)  e.lastName   = 'At least 2 characters'

  if (!form.position.trim())                e.position   = 'Position is required'
  else if (form.position.trim().length < 2)  e.position   = 'At least 2 characters'

  if (form.telephone && !RW_PHONE.test(form.telephone))
    e.telephone = 'Use Rwandan format: +250788123456 or 0788123456'

  if (!form.gender)                         e.gender     = 'Please select a gender'

  if (!form.hiredDate)                      e.hiredDate  = 'Hired date is required'
  else if (form.hiredDate > today)          e.hiredDate  = 'Hired date cannot be in the future'

  if (!form.department)                     e.department = 'Please select a department'

  return e
}

export default function Employees() {
  const { employees, loading, addEmployee, editEmployee, removeEmployee } = useEmployees()
  const { departments } = useDepartments()

  const [modal, setModal]   = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm]     = useState(emptyForm)
  const [errors, setErrors] = useState(emptyErrors)
  const [alert, setAlert]   = useState({ type: 'success', msg: '' })
  const [saving, setSaving] = useState(false)

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    // Clear the error for this field as the user types
    setErrors(e => ({ ...e, [k]: '' }))
  }

  const openModal = () => {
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
        setAlert({ type: 'success', msg: 'Employee updated successfully!' })
      } else {
        await addEmployee(form)
        setAlert({ type: 'success', msg: 'Employee added successfully!' })
      }
      closeModal()
    } catch (err) {
      setAlert({ type: 'error', msg: err.message || 'Failed to save employee' })
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this employee?')) return
    try {
      await removeEmployee(id)
      setAlert({ type: 'success', msg: 'Employee deleted.' })
    } catch (err) {
      setAlert({ type: 'error', msg: err.message })
    }
  }

  const columns = [
    { key: 'employeeNumber', label: '#',         render: r => <span className="badge-blue">{r.employeeNumber}</span> },
    { key: 'firstName',      label: 'Full Name',  render: r => <span className="font-semibold">{r.firstName} {r.lastName}</span> },
    { key: 'telephone',      label: 'Telephone',  render: r => r.telephone || '—' },
    { key: 'position',       label: 'Position' },
    { key: 'gender',         label: 'Gender',     render: r => <span className={r.gender === 'Male' ? 'badge-blue' : 'badge-amber'}>{r.gender}</span> },
    { key: 'department',     label: 'Department', render: r => r.department?.departmentName || '—' },
    { key: 'hiredDate',      label: 'Hired',      render: r => formatDate(r.hiredDate) },
    { key: 'actions',        label: 'Actions',    render: r => (
      <div className="flex gap-2">
        <Button variant="warning" icon={Pencil} onClick={() => openEdit(r)}>Edit</Button>
        <Button variant="danger" icon={Trash2} onClick={() => handleDelete(r._id)}>Delete</Button>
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

      {alert.msg && (
        <Alert type={alert.type} message={alert.msg} onClose={() => setAlert({ ...alert, msg: '' })} />
      )}

      <Table columns={columns} data={employees} loading={loading} emptyMessage="No employees yet." />

      <Modal isOpen={modal} title={editing ? 'Update Employee' : 'Add New Employee'} onClose={closeModal}>
        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <FormInput
            label="First Name *"
            value={form.firstName}
            error={errors.firstName}
            onChange={e => set('firstName', e.target.value)}
          />
          <FormInput
            label="Last Name *"
            value={form.lastName}
            error={errors.lastName}
            onChange={e => set('lastName', e.target.value)}
          />
          <FormInput
            label="Position *"
            value={form.position}
            error={errors.position}
            onChange={e => set('position', e.target.value)}
          />
          <FormInput
            label="Telephone"
            placeholder="+25078.. / 073......."
            value={form.telephone}
            error={errors.telephone}
            onChange={e => set('telephone', e.target.value)}
          />
          <FormInput
            label="Address"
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

          {/* Gender */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Gender *
            </label>
            <select
              className={`input-field ${errors.gender ? 'border-red-400 focus:ring-red-400' : ''}`}
              value={form.gender}
              onChange={e => set('gender', e.target.value)}
            >
              <option value="">Select gender</option>
              {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            {errors.gender && <span className="text-xs text-red-500">{errors.gender}</span>}
          </div>

          {/* Department */}
          <div className="flex flex-col gap-1 sm:col-span-2">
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
                <option key={d._id} value={d._id}>{d.departmentName}</option>
              ))}
            </select>
            {errors.department && <span className="text-xs text-red-500">{errors.department}</span>}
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
    </div>
  )
}
