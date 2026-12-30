import React, { useEffect } from 'react';
import { siteContent } from '@/config/content';
import { PortalProvider } from '@/context/PortalContext';
import { AppRoutes } from '@/routes/AppRoutes';

export const App: React.FC = () => {
  useEffect(() => {
    document.title = siteContent.brand.pageTitle;
  }, []);

  return (
    <PortalProvider>
      <AppRoutes />
    </PortalProvider>
  );
};

export default App;
