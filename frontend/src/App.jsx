import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { StadiumProvider } from './contexts/StadiumContext';
import MainLayout from './components/MainLayout';
import Dashboard from './pages/Dashboard';
import ChatAssistant from './pages/ChatAssistant';
import StadiumExplorer from './pages/StadiumExplorer';
import CrowdMonitor from './pages/CrowdMonitor';
import TransportHub from './pages/TransportHub';
import VolunteerWorkspace from './pages/VolunteerWorkspace';
import IncidentCenter from './pages/IncidentCenter';
import Analytics from './pages/Analytics';
import Gamification from './pages/Gamification';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <StadiumProvider>
            <BrowserRouter>
              <Routes>
                <Route element={<MainLayout />}>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/chat" element={<ChatAssistant />} />
                  <Route path="/stadiums" element={<StadiumExplorer />} />
                  <Route path="/crowd" element={<CrowdMonitor />} />
                  <Route path="/transport" element={<TransportHub />} />
                  <Route path="/volunteers" element={<VolunteerWorkspace />} />
                  <Route path="/incidents" element={<IncidentCenter />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="/gamification" element={<Gamification />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </StadiumProvider>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
