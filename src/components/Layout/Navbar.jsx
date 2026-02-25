import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, Layout, Plus } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white border-b border-gray-200 px-4 py-3">
            <div className="flex justify-between items-center max-w-7xl mx-auto">
                <div className="flex items-center space-x-2">
                    <Layout className="h-6 w-6 text-blue-600" />
                    <span className="text-xl font-bold text-gray-800">Tracker</span>
                </div>

                <div className="flex items-center space-x-4">
                    <div className="hidden md:flex items-center space-x-2">
                        <span className="text-sm text-gray-600">Welcome, {user?.name}</span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="p-2 rounded-full hover:bg-gray-100 text-gray-600 transition-colors"
                        title="Logout"
                    >
                        <LogOut className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
