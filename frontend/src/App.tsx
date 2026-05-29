import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Insights from './pages/Insights';
import Settings from './pages/Settings';

function NavItem({ to, icon, label }: { to: string; icon: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl transition-colors text-xs font-medium ${
          isActive ? 'text-primary-600' : 'text-gray-400 hover:text-gray-600'
        }`
      }
    >
      <span className="text-xl">{icon}</span>
      <span>{label}</span>
    </NavLink>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col max-w-2xl mx-auto">
        <main className="flex-1 pb-20">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>

        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-lg z-50">
          <div className="max-w-2xl mx-auto flex justify-around px-2 py-1">
            <NavItem to="/" icon="📝" label="Hoje" />
            <NavItem to="/dashboard" icon="📊" label="Progresso" />
            <NavItem to="/insights" icon="✨" label="Insights" />
            <NavItem to="/settings" icon="⚙️" label="Hábitos" />
          </div>
        </nav>
      </div>
    </BrowserRouter>
  );
}
