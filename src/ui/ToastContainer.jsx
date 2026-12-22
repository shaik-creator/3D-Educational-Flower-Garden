import { useValley } from '../store'

export default function ToastContainer() {
  const toasts = useValley((s) => s.toasts)
  const dismissToast = useValley((s) => s.dismissToast)

  if (!toasts.length) return null

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast-item ${t.tone || 'info'}`} onClick={() => dismissToast(t.id)}>
          <div className="toast-dot" aria-hidden="true" />
          <div>
            <strong>{t.title}</strong>
            {t.subtitle && <span>{t.subtitle}</span>}
          </div>
        </div>
      ))}
    </div>
  )
}
