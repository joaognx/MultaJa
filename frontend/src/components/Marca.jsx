// Logo do MultaJá: o "cartão vermelho" do condomínio — um cartão de advertência
// com a casa vazada. As linhas opcionais de movimento são o "Já".
//   variante="clara"  → para fundos claros (texto preto)
//   variante="escura" → para fundos escuros (texto branco)
export function SimboloCartao({ tamanho = 32, linhas = false, className }) {
  return (
    <svg
      className={className}
      viewBox={linhas ? '0 40 512 432' : '150 70 290 372'}
      width={tamanho}
      height={tamanho}
      aria-hidden="true"
    >
      {linhas && (
        <g stroke="currentColor" strokeWidth="20" strokeLinecap="round">
          <line x1="40" y1="210" x2="110" y2="210" />
          <line x1="20" y1="262" x2="90" y2="262" />
          <line x1="52" y1="314" x2="122" y2="314" />
        </g>
      )}
      <g transform="rotate(-10 285 256)">
        <rect x="170" y="96" width="230" height="320" rx="22" fill="var(--vermelho)" />
        <path d="M218 290 L285 232 L352 290 V362 H218 Z" fill="var(--branco)" />
        <rect x="268" y="312" width="34" height="50" fill="var(--vermelho)" />
      </g>
    </svg>
  )
}

export default function Marca({ className, variante = 'clara' }) {
  return (
    <span className={`marca marca-${variante} ${className ?? ''}`} aria-label="MultaJá">
      <SimboloCartao tamanho={30} className="marca-simbolo" />
      <span className="marca-texto" aria-hidden="true">
        multajá
      </span>
    </span>
  )
}
