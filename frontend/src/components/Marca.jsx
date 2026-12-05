// Logo do MultaJá: o "cartão amarelo" do condomínio — um cartão de advertência com a casa,
// chegando rápido (as linhas de movimento são o "Já").
//   variante="clara"  → para fundos claros (texto preto)
//   variante="escura" → para fundos escuros (texto creme, linhas creme)
export function SimboloCartao({ tamanho = 32, linhas = true, corLinhas = 'currentColor', className }) {
  return (
    <svg
      className={className}
      viewBox={linhas ? '0 0 512 512' : '120 50 330 412'}
      width={tamanho}
      height={tamanho}
      aria-hidden="true"
    >
      {linhas && (
        <g stroke={corLinhas} strokeWidth="18" strokeLinecap="round">
          <line x1="40" y1="210" x2="110" y2="210" />
          <line x1="20" y1="262" x2="90" y2="262" />
          <line x1="52" y1="314" x2="122" y2="314" />
        </g>
      )}
      <g transform="rotate(-12 280 256)">
        <rect x="170" y="96" width="230" height="320" rx="28" fill="var(--amarelo)" stroke="var(--tinta)" strokeWidth="16" />
        <path
          d="M222 286 L285 228 L348 286 V352 H222 Z"
          fill="var(--tinta)"
          stroke="var(--tinta)"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <rect x="270" y="304" width="30" height="48" rx="4" fill="var(--amarelo)" />
      </g>
    </svg>
  )
}

export default function Marca({ className, variante = 'clara' }) {
  return (
    <span className={`marca marca-${variante} ${className ?? ''}`} aria-label="MultaJá">
      <SimboloCartao tamanho={52} className="marca-simbolo" />
      <span className="marca-texto" aria-hidden="true">
        MULTA<span className="marca-ja">JÁ</span>
      </span>
    </span>
  )
}
