import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import TopBar from './components/layout/TopBar';
import Dashboard from './pages/Dashboard';
import Documents from './pages/Documents';
import DocumentDetail from './pages/DocumentDetail';
import Rules from './pages/Rules';
import Settings from './pages/Settings';
import { Toaster } from './components/ui/toaster';

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <div className="min-h-screen bg-slate-50">
        <TopBar />
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/documenti" element={<Documents />} />
            <Route path="/documenti/:id" element={<DocumentDetail />} />
            <Route path="/regole" element={<Rules />} />
            <Route path="/impostazioni" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="py-4 text-center text-xs text-slate-400">
          Powered by Docuflow-AI · IBM Enterprise Advantage · Demo mockup
        </footer>
        <Toaster />
      </div>
    </BrowserRouter>
  );
}

export default App;

// Made with Bob
