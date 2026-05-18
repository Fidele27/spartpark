
export default function FormInput({ label, error, icon: Icon, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
        )}
        <input className={`input-field ${Icon ? 'pl-9' : ''} ${error ? 'border-red-400 focus:ring-red-400' : ''} ${className}`} {...props} />
      </div>
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  )
}
