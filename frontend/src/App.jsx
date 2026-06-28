import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Header } from './components/Header';
import { ReleaseForm } from './pages/ReleaseForm';
import { ReleaseList } from './pages/ReleaseList';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <Header />
          <Routes>
            <Route path="/" element={<ReleaseList />} />
            <Route path="/releases/new" element={<ReleaseForm />} />
            <Route path="/releases/:id" element={<ReleaseForm />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}
