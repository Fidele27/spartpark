export default function Alert({ type = 'success', message, onClose }) {
  if (!message) return null
  const styles = {
    success: 'bg-green-50 border-green-500 text-green-800',
    error:   'bg-green-50 border-green-700 text-green-900',
    info:    'bg-green-50 border-green-400 text-green-700',
  }
  const icons = {
    success: '',
    error: '',
    info: '',
  }
  return (
    <div className={`border-l-4 rounded-lg px-4 py-3 text-sm flex justify-between items-center mb-4 ${styles[type]}`}>
      <span className="font-medium">{message}</span>
      {onClose && (
        <button onClick={onClose} className="ml-4 font-bold text-lg leading-none opacity-60 hover:opacity-100 text-green-800">
          &times;
        </button>
      )}
    </div>
  )
}
