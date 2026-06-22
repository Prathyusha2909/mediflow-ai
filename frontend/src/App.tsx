import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { PatientsPage } from './pages/PatientsPage';
import { ClinicalNotesPage } from './pages/ClinicalNotesPage';
import { PrescriptionsPage } from './pages/PrescriptionsPage';
import { AiSummariesPage } from './pages/AiSummariesPage';
import { AuditLogsPage } from './pages/AuditLogsPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="patients" element={<ProtectedRoute roles={['DOCTOR', 'ADMIN']}><PatientsPage /></ProtectedRoute>} />
        <Route path="clinical-notes" element={<ClinicalNotesPage />} />
        <Route path="prescriptions" element={<PrescriptionsPage />} />
        <Route path="ai-summaries" element={<ProtectedRoute roles={['DOCTOR']}><AiSummariesPage /></ProtectedRoute>} />
        <Route path="audit-logs" element={<ProtectedRoute roles={['ADMIN']}><AuditLogsPage /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

