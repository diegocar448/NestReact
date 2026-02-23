/**
 * App.tsx — Componente raiz da aplicação React.
 *
 * Nota: Este arquivo ainda contém o template padrão do Vite (contador + logos).
 * Em produção, deve ser substituído pelo roteamento da aplicação, envolvendo
 * o AuthProvider e as rotas com React Router.
 *
 * Estrutura esperada em produção:
 *   <AuthProvider>
 *     <BrowserRouter>
 *       <Routes>
 *         <Route path="/login" element={<LoginPage />} />
 *         <Route element={<PrivateRoute />}>
 *           <Route element={<MainLayout />}>
 *             <Route path="/" element={<Dashboard />} />
 *             ...
 *           </Route>
 *         </Route>
 *       </Routes>
 *     </BrowserRouter>
 *   </AuthProvider>
 */
import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  )
}

export default App
