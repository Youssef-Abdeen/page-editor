'use client';

import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { demoConfig } from '@/platform/config/demoConfig';
import { brandingFromPalette, createAppTheme } from '@/platform/ui/theme';

const theme = createAppTheme(brandingFromPalette(demoConfig.palette));

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider options={{ key: 'mui' }}>
      {/* storageManager={null}: the theme is light only, so MUI must not read a stored dark mode. */}
      <MuiThemeProvider theme={theme} storageManager={null}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </AppRouterCacheProvider>
  );
}
