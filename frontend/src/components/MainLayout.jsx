import { Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LandingPage from '../pages/LandingPage';
import Sidebar from './Sidebar';
import Header from './Header';
import NotificationToast from './NotificationToast';
import './MainLayout.css';

export default function MainLayout() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <LandingPage />;
  }

  return (
    <div className="layout">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Sidebar />
      <div className="layout-main">
        <Header />
        <main id="main-content" className="layout-content" role="main">
          <Outlet />
        </main>
      </div>
      <NotificationToast />
    </div>
  );
}
