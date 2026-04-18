import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Scanner from './pages/Scanner';
import { Shield, LayoutDashboard, Search, Settings as SettingsIcon, History } from 'lucide-react';

const Sidebar = () => (
    <div className="w-64 h-screen glass border-r border-white/5 p-6 flex flex-col space-y-8 fixed">
        <div className="flex items-center gap-3 text-primary">
            <Shield className="w-8 h-8 fill-primary/20" />
            <span className="text-xl font-bold tracking-tighter text-white">BlockPhish<span className="text-primary italic">AI</span></span>
        </div>

        <nav className="flex-1 space-y-2">
            <Link to="/" className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all text-slate-300 hover:text-white">
                <LayoutDashboard className="w-5 h-5" />
                <span className="font-medium">Dashboard</span>
            </Link>
            <Link to="/scanner" className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all text-slate-300 hover:text-white">
                <Search className="w-5 h-5" />
                <span className="font-medium">Deep Scanner</span>
            </Link>
            <Link to="/logs" className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all text-slate-300 hover:text-white">
                <History className="w-5 h-5" />
                <span className="font-medium">Threat Log</span>
            </Link>
        </nav>

        <div className="space-y-2">
            <Link to="/settings" className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all text-slate-300 hover:text-white">
                <SettingsIcon className="w-5 h-5" />
                <span className="font-medium">Settings</span>
            </Link>
        </div>
    </div>
);

function App() {
    return (
        <Router>
            <div className="flex bg-background min-h-screen text-foreground font-sans">
                <Sidebar />
                <main className="flex-1 ml-64 min-h-screen overflow-y-auto">
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/scanner" element={<Scanner />} />
                        <Route path="/logs" element={<div className="p-8 text-2xl font-bold">Historical Threat Log (Coming Soon)</div>} />
                        <Route path="/settings" element={<div className="p-8 text-2xl font-bold">System Settings</div>} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

export default App;
