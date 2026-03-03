import { createContext, useState, useMemo, useCallback, type ReactNode, useContext } from 'react';
import { ThemeProvider as MuiThemeProvider, createTheme, CssBaseline } from '@mui/material';

/**
 * ThemeContext — gerencia o toggle entre dark mode e light mode.
 *
 * COMO FUNCIONA:
 * 1. Armazena o modo atual ('light' | 'dark') no estado React
 * 2. Persiste a preferencia no localStorage (sobrevive a reloads)
 * 3. Cria dinamicamente um theme do MUI com createTheme()
 * 4. Envolve a aplicacao com MuiThemeProvider para aplicar as cores
 * 5. CssBaseline normaliza os estilos CSS base (reset) de acordo com o tema
 */

type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  mode: ThemeMode;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>(null!);

/** Hook para acessar o ThemeContext */
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(
    () => (localStorage.getItem('themeMode') as ThemeMode) || 'light'
  );

  const toggleTheme = useCallback(() => {
    setMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('themeMode', next);
      return next;
    });
  }, []);

  const theme = useMemo(() => createTheme({
    palette: { mode },
  }), [mode]);

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
}
