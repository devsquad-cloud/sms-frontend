import { Link, useNavigate, useLocation } from "react-router-dom";

export default function StudentLayout({ children }) {
    const navigate = useNavigate();
    const location = useLocation();

    const logout = () => {
        localStorage.removeItem("user");
        navigate("/");
    };

    const isActive = (path) => location.pathname === path;

    return (
        <div className="flex min-h-screen bg-gray-50">
            {/* Sidebar */}
            <div className="w-64 bg-white shadow-lg">
                <div className="p-6 border-b">
                    <h2 className="text-xl font-bold text-blue-600">Student Portal</h2>
                </div>
                <nav className="mt-6 px-4 space-y-2">
                    <Link
                        to="/student"
                        className={`block px-4 py-2 rounded transition-colors ${isActive("/student")
                            ? "bg-blue-50 text-blue-600 font-medium"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                            }`}
                    >
                        Dashboard
                    </Link>
                    <Link
                        to="/student/marks"
                        className={`block px-4 py-2 rounded transition-colors ${isActive("/student/marks")
                            ? "bg-blue-50 text-blue-600 font-medium"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                            }`}
                    >
                        Marks
                    </Link>
                    <Link
                        to="/student/attendance"
                        className={`block px-4 py-2 rounded transition-colors ${isActive("/student/attendance")
                            ? "bg-blue-50 text-blue-600 font-medium"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                            }`}
                    >
                        Attendance
                    </Link>
                    <button
                        onClick={logout}
                        className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded mt-8"
                    >
                        Logout
                    </button>
                </nav>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
                <header className="bg-white shadow-sm h-16 flex items-center justify-end px-8 border-b">
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-500">Welcome, Student</span>
                        <button
                            onClick={logout}
                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded text-sm font-medium transition-colors"
                        >
                            Logout
                        </button>
                    </div>
                </header>
                <main className="flex-1 p-8 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
