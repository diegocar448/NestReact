/**
 * main.tsx — Ponto de entrada do frontend React.
 *
 * Este arquivo é o bootstrap da aplicação:
 * 1. Seleciona o elemento DOM com id="root" (definido no index.html)
 * 2. Cria a raiz React (createRoot — React 18+)
 * 3. Renderiza o App envolvido em StrictMode
 *
 * StrictMode é um wrapper de desenvolvimento que:
 * - Detecta efeitos colaterais inseguros
 * - Avisa sobre APIs depreciadas
 * - Renderiza componentes duas vezes (apenas em dev) para detectar bugs
 * - NÃO afeta a build de produção (é removido automaticamente)
 *
 * O operador ! (non-null assertion) em getElementById('root')!
 * garante ao TypeScript que o elemento existe (confiamos no index.html).
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
