// Estados de tela: carregando, erro e vazio.

export function Carregando({ texto = 'Carregando…' }) {
  return (
    <div className="estado" role="status">
      <span className="estado-spinner" aria-hidden="true" />
      {texto}
    </div>
  )
}

export function ErroAviso({ mensagem, onTentarDeNovo }) {
  return (
    <div className="estado estado-erro" role="alert">
      <p>{mensagem}</p>
      {onTentarDeNovo && (
        <button type="button" className="botao botao-claro" onClick={onTentarDeNovo}>
          Tentar de novo
        </button>
      )}
    </div>
  )
}

export function Vazio({ titulo, children }) {
  return (
    <div className="estado estado-vazio">
      <p className="estado-titulo">{titulo}</p>
      {children}
    </div>
  )
}
