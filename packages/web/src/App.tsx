import { Routes, Route } from 'react-router-dom';
import { DevicesProvider } from '@/hooks/use-devices';
import { Dashboard } from '@/pages/Dashboard';
import { DeviceDetail } from '@/pages/DeviceDetail';

export function App() {
  return (
    <DevicesProvider>
      <div className="min-h-screen">
        <header className="border-b border-border px-6 py-4">
          <a href="/" className="text-xl font-bold tracking-tight">
            Roku Manager
          </a>
        </header>
        <main className="p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/device/:ip" element={<DeviceDetail />} />
          </Routes>
        </main>
      </div>
    </DevicesProvider>
  );
}
