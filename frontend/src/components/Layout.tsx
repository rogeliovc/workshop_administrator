import { Link, Outlet } from 'react-router-dom';
import { LayoutDashboard, Users, Wrench } from 'lucide-react';

const Layout = () => {
    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-800 text-white">
                <div className="p-6">
                    <h1 className="text-2xl font-bold">Taller Admin</h1>
                </div>
                <nav className="mt-6">
                    <Link to="/" className="flex items-center px-6 py-3 hover:bg-slate-700 transition-colors">
                        <LayoutDashboard className="w-5 h-5 mr-3" />
                        Dashboard
                    </Link>
                    <Link to="/clients" className="flex items-center px-6 py-3 hover:bg-slate-700 transition-colors">
                        <Users className="w-5 h-5 mr-3" />
                        Clientes
                    </Link>
                    <Link to="/jobs" className="flex items-center px-6 py-3 hover:bg-slate-700 transition-colors">
                        <Wrench className="w-5 h-5 mr-3" />
                        Trabajos
                    </Link>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-8">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
