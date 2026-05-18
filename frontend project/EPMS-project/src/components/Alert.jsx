export default function Alert({ type = 'success', message, onClose }) {
  if (!message) return null
  const styles = {
    success: 'bg-green-50 border-green-400 text-green-800',
    error:   'bg-red-50 border-red-400 text-red-800',
    info:    'bg-blue-50 border-blue-400 text-blue-800',
  }
  return (
    <div className={`border rounded-lg px-4 py-3 text-sm flex justify-between items-center mb-4 ${styles[type]}`}>
      <span>{message}</span>
      {onClose && (
        <button onClick={onClose} className="ml-4 font-bold text-lg leading-none opacity-60 hover:opacity-100">
          &times;
        </button>
      )}
    </div>
  )
}