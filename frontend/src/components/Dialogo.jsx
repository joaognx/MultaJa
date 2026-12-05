import { useEffect, useRef } from 'react'

// Janela modal usando o <dialog> nativo: prende o foco, fecha com Esc e escurece o fundo.
export default function Dialogo({ aberto, titulo, onFechar, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    if (aberto && !dialogo.open) dialogo.showModal()
    if (!aberto && dialogo.open) dialogo.close()
  }, [aberto])

  return (
    <dialog
      ref={ref}
      className="dialogo"
      aria-labelledby="dialogo-titulo"
      onClose={onFechar}
      onCancel={onFechar}
    >
      <h2 id="dialogo-titulo" className="dialogo-titulo">
        {titulo}
      </h2>
      {children}
    </dialog>
  )
}
