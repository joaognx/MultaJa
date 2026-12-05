import { Link } from 'react-router-dom'

export default function Voltar({ para, children }) {
  return (
    <Link to={para} className="voltar">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      {children}
    </Link>
  )
}
