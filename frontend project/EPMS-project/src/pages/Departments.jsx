import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useDepartments } from '../hooks/useDepartments'
import Table from '../components/Table'
import Button from '../components/Button'
import FormInput from '../components/FormInput'
import Modal from '../components/Modal'
import Alert from '../components/Alert'
import { formatCurrency } from '../utils/formatCurrency'

const emptyForm = { departmentCode: '', departmentName: '', grossSalary: '' }
const emptyErrors = { departmentCode: '', departmentName: '', grossSalary: '' }

const CODE_RE = /^[a-zA-Z0-9]+$/
const NAME_RE = /^[a-zA-ZÀ-ÿ\s'\-&]+$/

function validate(form) {
  const e = { ...emptyErrors }

  if (!form.departmentCode.trim()) {
    e.departmentCode = 'Department code is required'
  } else if (form.departmentCode.trim().length < 2) {
    e.departmentCode = 'At least 2 characters'
  } else if (!CODE_RE.test(form.departmentCode.trim())) {
    e.departmentCode = 'Code must contain letters or numbers only (no spaces)'
  }

  if (!form.departmentName.trim()) {
    e.departmentName = 'Department name is required'
  } else if (form.departmentName.trim().length < 2) {
    e.departmentName = 'At least 2 characters'
  } else if (/^\d+$/.test(form.departmentName.trim())) {
    e.departmentName = 'Name cannot be a number'
  } else if (!NAME_RE.test(form.departmentName.trim())) {
    e.departmentName = 'Name must contain letters only'
  }

  const salary = Number(form.grossSalary)
  if (!form.grossSalary) {
    e.grossSalary = 'Gross salary is required'
  } else if (isNaN(salary) || salary <= 0) {
    e.grossSalary = 'Must be a positive number greater than 0'
  }

  return e
}

export default function Departments() {
  const { departments, loading, addDepartment, editDepartment, removeDepartment } = useDepartments()
  
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState(emptyErrors)
  const [alert, setAlert] = useState({ type: 'success', msg: '' })
  const [saving, setSaving] = useState(false)

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => ({ ...e, [k]: '' }))
  }

  const openAdd = () => {
    setEditing(null)
    setForm(emptyForm)
    setErrors(emptyErrors)
    setModal(true)
  }

  const openEdit = (dept) => {
    setEditing(dept._id)
    setForm({
      departmentCode: dept.departmentCode,
      departmentName: dept.departmentName,
      grossSalary: String(dept.grossSalary),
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

    setSaving(true)
    const payload = {
      departmentCode: form.departmentCode.toUpperCase(),
      departmentName: form.departmentName,
      grossSalary: Number(form.grossSalary),
    }
    try {
      if (editing) {
        await editDepartment(editing, payload)
        setAlert({ type: 'success', msg: 'Department updated successfully!' })
      } else {
        await addDepartment(payload)
        setAlert({ type: 'success', msg: 'Department added successfully!' })
      }
      closeModal()
      setForm(emptyForm)
      setEditing(null)
    } catch (err) {
      setAlert({ type: 'error', msg: err.message || 'Operation failed' })
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this department? This will affect related employees.')) return
    try {
      await removeDepartment(id)
      setAlert({ type: 'success', msg: 'Department deleted.' })
    } catch (err) {
      setAlert({ type: 'error', msg: err.message })
    }
  }

  const columns = [
    { key: 'departmentCode', label: 'Code', render: r => <span className="badge-green-light font-mono">{r.departmentCode}</span> },
    { key: 'departmentName', label: 'Name' },
    { key: 'grossSalary', label: 'Gross Salary', render: r => <span className="font-semibold">{formatCurrency(r.grossSalary)}</span> },
    { key: 'actions', label: 'Actions', render: r => (
      <div className="flex gap-1.5">
        <button onClick={() => openEdit(r)} className="p-1.5 rounded-md text-green-600 hover:bg-green-50 transition-all" title="Edit">
          <Pencil size={16} />
        </button>
        <button onClick={() => handleDelete(r._id)} className="p-1.5 rounded-md text-green-800 hover:bg-green-50 transition-all" title="Delete">
          <Trash2 size={16} />
        </button>
      </div>
    )},
  ]

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <div>
          <h1 className="page-title">Departments</h1>
          <p className="page-subtitle">{departments.length} departments registered</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={openAdd} className="w-full sm:w-auto">
          Add Department
        </Button>
      </div>

      {alert.msg && (
        <Alert type={alert.type} message={alert.msg} onClose={() => setAlert({ ...alert, msg: '' })} />
      )}

      <Table columns={columns} data={departments} loading={loading} emptyMessage="No departments yet." />

      <Modal isOpen={modal} title={editing ? 'Update Department' : 'Add Department'} onClose={closeModal}>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <FormInput
            label="Department Code *"
            placeholder="e.g. IT, HR, FIN"
            value={form.departmentCode}
            error={errors.departmentCode}
            onChange={e => set('departmentCode', e.target.value.toUpperCase())}
          />
          <FormInput
            label="Department Name *"
            placeholder="e.g. Information Technology"
            value={form.departmentName}
            error={errors.departmentName}
            onChange={e => set('departmentName', e.target.value)}
          />
          <FormInput
            label="Gross Salary (RWF) *"
            type="number"
            placeholder="300000"
            value={form.grossSalary}
            error={errors.grossSalary}
            onChange={e => set('grossSalary', e.target.value)}
          />
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button variant="primary" type="submit" loading={saving} className="flex-1">
              {editing ? 'Update' : 'Save'} Department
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
