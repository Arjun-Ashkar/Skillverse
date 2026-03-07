import { useState } from 'react';
import { NavLink, Outlet, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, User, FileText, Activity, LogOut, Command, Bell, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CommandPalette } from '../components/CommandPalette';
import { useAuth } from '../hooks/useAuth';
import { Logo } from '../components/ui/Logo';

export const DashboardLayout = () => {
    const location = useLocation();
    const { user, loading: authLoading, logout } = useAuth();
    const [showNotifications, setShowNotifications] = useState(false);

    // Show loading while checking authentication
    if (authLoading) {
        return (
            <div className="min-h-screen bg-[#030712] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 animate-pulse" />
                    <p className="text-slate-400 text-sm">Loading...</p>
                </div>
            </div>
        );
    }

    // Redirect to login if not authenticated
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    const NAV_ITEMS = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: User, label: 'My Profile', path: '/profile' },
        { icon: Activity, label: 'Analysis', path: '/analysis' },
        { icon: Bot, label: 'Mock Interview', path: '/interview' },
        { icon: FileText, label: 'History', path: '/history' },
    ];

    return (
        <div className="flex h-screen w-full bg-[#030712] text-white overflow-hidden font-sans">
            <CommandPalette />

            {/* Premium Sidebar */}
            <aside className="w-72 border-r border-white/5 bg-gradient-to-b from-[#0a0f1a]/95 to-[#030712]/95 backdrop-blur-xl flex flex-col relative">
                {/* Sidebar Glow */}
                <div className="absolute top-20 left-10 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

                {/* Logo */}
                <div className="p-6 border-b border-white/5 relative z-10">
                    <Logo size="md" />
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2 relative z-10">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-4">Menu</p>
                    {NAV_ITEMS.map((item, index) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <motion.div
                                key={item.path}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.15 + index * 0.05 }}
                            >
                                <NavLink
                                    to={item.path}
                                    className={`
                                        relative flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group
                                        ${isActive
                                            ? 'text-white'
                                            : 'text-slate-400 hover:text-white hover:bg-white/5'}
                                    `}
                                >
                                    <AnimatePresence>
                                        {isActive && (
                                            <motion.div
                                                layoutId="activeNavBg"
                                                className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/10 to-transparent rounded-xl"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                            />
                                        )}
                                    </AnimatePresence>

                                    {/* Active indicator line */}
                                    {isActive && (
                                        <motion.div
                                            layoutId="activeNavLine"
                                            className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-blue-400 to-purple-500 rounded-r-full"
                                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                        />
                                    )}

                                    <item.icon className={`h-5 w-5 relative z-10 transition-colors ${isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-white'}`} />
                                    <span className="font-medium relative z-10">{item.label}</span>

                                    {isActive && (
                                        <div className="absolute right-3 h-2 w-2 rounded-full bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.8)]" />
                                    )}
                                </NavLink>
                            </motion.div>
                        );
                    })}
                </nav>

                {/* User Footer */}
                <div className="p-4 border-t border-white/5 relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 transition-all duration-300 cursor-pointer group"
                        onClick={logout}
                    >
                        <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-yellow-400 via-orange-500 to-pink-500 border-2 border-[#030712] shadow-lg shadow-orange-500/20" />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-white truncate">{user?.name || 'Guest User'}</p>
                            <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                                Online
                            </p>
                        </div>
                        <LogOut className="h-4 w-4 text-slate-500 group-hover:text-rose-400 transition-colors" />
                    </motion.div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto relative">
                {/* Background Mesh */}
                <div className="fixed inset-0 pointer-events-none z-0">
                    <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-gradient-to-br from-blue-600/5 to-purple-600/5 rounded-full blur-[100px]" />
                    <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] bg-gradient-to-tr from-pink-600/5 to-orange-600/5 rounded-full blur-[80px]" />
                </div>

                {/* Top Header */}
                <header className="sticky top-0 z-40 flex items-center justify-between px-8 py-4 backdrop-blur-xl bg-[#030712]/80 border-b border-white/5">
                    {/* Breadcrumbs */}
                    <motion.div
                        className="flex items-center gap-2 text-sm"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <span className="text-slate-500 hover:text-slate-300 transition-colors cursor-pointer">Home</span>
                        <span className="text-slate-600">/</span>
                        <span className="text-white capitalize font-medium">{location.pathname.replace('/', '') || 'Dashboard'}</span>
                    </motion.div>

                    <div className="flex items-center gap-3">
                        {/* Command K Button */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ scale: 1.05 }}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-400 cursor-pointer hover:bg-white/10 hover:border-white/20 transition-all"
                            onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
                        >
                            <Command className="h-4 w-4" />
                            <span>Search</span>
                            <div className="flex items-center gap-0.5 ml-2">
                                <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-[10px] font-medium">⌘</span>
                                <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-[10px] font-medium">K</span>
                            </div>
                        </motion.div>

                        {/* Notification Bell */}
                        <div className="relative">
                            <motion.button
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setShowNotifications(!showNotifications)}
                                className="relative p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                            >
                                <div className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-rose-500 border-2 border-[#030712] shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
                                <Bell className="h-5 w-5" />
                            </motion.button>

                            <AnimatePresence>
                                {showNotifications && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                            className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-white/10 bg-[#0a0f1a]/95 backdrop-blur-xl shadow-2xl z-50 overflow-hidden"
                                        >
                                            <div className="p-4 border-b border-white/5 flex items-center justify-between">
                                                <h3 className="font-semibold text-white">Notifications</h3>
                                                <span className="text-xs text-blue-400 cursor-pointer hover:text-blue-300">Mark all read</span>
                                            </div>
                                            <div className="p-2">
                                                <div className="p-4 text-center text-slate-500 text-sm">
                                                    No new notifications
                                                </div>
                                            </div>
                                        </motion.div>
                                    </>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="p-8 pb-32 max-w-7xl mx-auto relative z-10">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};
