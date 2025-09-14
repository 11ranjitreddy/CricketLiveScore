// src/App.tsx
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './store';
import { loadSessionFromStorage } from './features/auth/authSlice';
import { AppRoutes } from './routes';
import { Navbar } from './components/Navbar';
import { NotificationToast } from './components/NotificationToast';

function App() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector(state => state.ui.theme);

  useEffect(() => {
    dispatch(loadSessionFromStorage());
  }, [dispatch]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-4 py-6">
        <AppRoutes />
      </main>
      <NotificationToast />
    </div>
  );
}

export default App;