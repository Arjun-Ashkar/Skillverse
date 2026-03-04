import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, User, FileText, Activity, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const CommandPalette = () => {
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();

    // Toggle on Cmd+K
    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setOpen((open) => !open);
            }
        };
        document.addEventListener('keydown', down);
        return () => document.removeEventListener('keydown', down);
    }, []);

    const [query, setQuery] = useState('');

    const ACTIONS = [
        { label: 'Go to Dashboard', icon: Home, action: () => navigate('/dashboard') },
        { label: 'View Profile', icon: User, action: () => navigate('/profile') },
        { label: 'Run Analysis', icon: Activity, action: () => navigate('/analysis') },
        { label: 'Upload Resume', icon: FileText, action: () => navigate('/profile') },
    ];

    const filteredActions = ACTIONS.filter(item =>
        item.label.toLowerCase().includes(query.toLowerCase())
    );

    return (
        <AnimatePresence>
            {open && (
                <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-[20vh]">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={() => setOpen(false)}
                    />

                    {/* Palette */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        className="relative w-full max-w-lg overflow-hidden rounded-xl border border-slate-700 bg-slate-900/90 shadow-2xl backdrop-blur-xl"
                    >
                        <div className="flex items-center border-b border-slate-700 px-4 py-3">
                            <Search className="mr-2 h-5 w-5 text-slate-400" />
                            <input
                                className="flex-1 bg-transparent text-lg text-white placeholder-slate-400 focus:outline-none"
                                placeholder="Type a command or search..."
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                autoFocus
                            />
                            <div className="flex items-center gap-1">
                                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-xs text-slate-400">ESC</span>
                            </div>
                        </div>

                        <div className="p-2">
                            <div className="px-2 py-1.5 text-xs font-medium text-slate-500">Suggestions</div>
                            {filteredActions.length > 0 ? (
                                filteredActions.map((item, i) => (
                                    <button
                                        key={i}
                                        onClick={() => { item.action(); setOpen(false); setQuery(''); }}
                                        className="flex w-full items-center gap-3 rounded-md px-2 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors group"
                                    >
                                        <item.icon className="h-4 w-4 text-slate-400 group-hover:text-cyan-400" />
                                        {item.label}
                                    </button>
                                ))
                            ) : (
                                <div className="px-2 py-4 text-center text-sm text-slate-500">
                                    No results found.
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
