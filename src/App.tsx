import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ConfigProvider } from 'tdesign-react';
import { AppShell } from './components/AppShell';
import { LanguageProvider, useLanguage } from './i18n/LanguageProvider';
import { getTDesignGlobalConfig } from './i18n/tdesign';
import { LoginPage } from './pages/LoginPage';
import { MembersPage } from './pages/MembersPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { SettingsPage } from './pages/SettingsPage';
import { WorkbenchPage } from './pages/WorkbenchPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/workbench" replace />} />
        <Route path="workbench" element={<WorkbenchPage />} />
        <Route path="members" element={<MembersPage />} />
        <Route path="opportunities" element={<OpportunitiesPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="login" element={<LoginPage />} />
      <Route path="*" element={<Navigate to="/workbench" replace />} />
    </Routes>
  );
}

/** Wires the TDesign global language bundle to the React language state. */
function LocalizedApp() {
  const { language } = useLanguage();
  return (
    <ConfigProvider globalConfig={getTDesignGlobalConfig(language)}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ConfigProvider>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <LocalizedApp />
    </LanguageProvider>
  );
}
