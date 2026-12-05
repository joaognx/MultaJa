import { useCallback, useEffect, useState } from 'react'

// Carrega dados de uma função assíncrona e controla carregando/erro.
// A função deve vir de useCallback para não recarregar a cada renderização.
export default function useRequisicao(carregar) {
  const [estado, setEstado] = useState({ dados: null, carregando: true, erro: null })

  const executar = useCallback(async () => {
    setEstado((e) => ({ ...e, carregando: true, erro: null }))
    try {
      const dados = await carregar()
      setEstado({ dados, carregando: false, erro: null })
    } catch (erro) {
      setEstado({ dados: null, carregando: false, erro })
    }
  }, [carregar])

  useEffect(() => {
    executar()
  }, [executar])

  return { ...estado, recarregar: executar }
}
