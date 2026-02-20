import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import InputPage from './pages/InputPage';
import DashboardPage from './pages/DashboardPage';
import LearnPage from './pages/LearnPage';
import AuthPage from './pages/AuthPage';
import HistoryPage from './pages/HistoryPage';
import PrivateRoute from './components/PrivateRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* Public Routes */}
          <Route path="auth" element={<AuthPage />} />
          <Route path="learn" element={<LearnPage />} />
          
          {/* Protected Main Features */}
          <Route index element={
            <PrivateRoute>
              <InputPage />
            </PrivateRoute>
          } />
          <Route path="results" element={
            <PrivateRoute>
              <DashboardPage />
            </PrivateRoute>
          } />
          <Route path="history" element={
            <PrivateRoute>
              <HistoryPage />
            </PrivateRoute>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
