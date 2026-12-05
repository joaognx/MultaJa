// Logo do MultaJá: uma fachada de 4 janelas, com a unidade notificada acesa.
export default function Marca({ className }) {
  return (
    <span className={`marca ${className ?? ''}`}>
      <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="currentColor" fillOpacity="0.16" />
        <rect x="8" y="8" width="7" height="7" rx="1.5" fill="currentColor" fillOpacity="0.55" />
        <rect x="17" y="8" width="7" height="7" rx="1.5" fill="currentColor" fillOpacity="0.55" />
        <rect x="8" y="17" width="7" height="7" rx="1.5" fill="currentColor" fillOpacity="0.55" />
        <rect x="17" y="17" width="7" height="7" rx="1.5" fill="var(--ambar)" />
      </svg>
      MultaJá
    </span>
  )
}
