export default function Button({ children, variant = 'primary', loading = false, icon: Icon, className = '', size = 'default', ...props }) {
  const variants = {
    primary:   'btn-primary',
    secondary: 'btn-secondary',
    success:   'btn-success',
    outline:   'btn-outline-green',
    ghost:     'btn-ghost',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    default: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  }

  return (
    <button
      className={`${variants[variant] || 'btn-primary'} ${sizes[size]} inline-flex items-center justify-center gap-2 min-h-[2.5rem] ${className}`}
      disabled={loading}
      {...props}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          <span className="hidden sm:inline">Loading...</span>
        </span>
      ) : (
        <>
          {Icon && <Icon size={16} aria-hidden="true" />}
          <span className="truncate">{children}</span>
        </>
      )}
    </button>
  )
}
