export default function Spinner({ size = 'md' }) {
  const s = size === 'sm' ? 'w-4 h-4' : 'w-8 h-8'
  return (
    <div className="flex justify-center items-center py-8">
      <div className={`${s} border-4 border-slate-200 border-t-green-600 rounded-full animate-spin`} />
    </div>
  )
}
