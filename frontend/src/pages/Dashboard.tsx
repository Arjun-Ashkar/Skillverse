import { useEffect, useState } from 'react';
import { GlassCard, StatCard } from '../components/ui/GlassCard';
import { TrendingUp, Zap, Target, Activity, Sparkles, ArrowRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import type { SavedProfile, StudentProfile } from '../api';
import { getProfiles, loadProfile } from '../api';
import {
    Chart as ChartJS,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import { Skeleton } from '../components/ui/Skeleton';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

// Register ChartJS
ChartJS.register(
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend
);

export const Dashboard = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [profiles, setProfiles] = useState<SavedProfile[]>([]);
    const [currentStats, setCurrentStats] = useState<StudentProfile | null>(null);

    useEffect(() => {
        async function fetchData() {
            try {
                if (user) {
                    const data = await getProfiles();
                    setProfiles(data.profiles || []);
                    if (data.profiles && data.profiles.length > 0) {
                        const latest = data.profiles[0];
                        const details = await loadProfile(latest.id);
                        setCurrentStats(details);
                    }
                }
            } catch (e) {
                console.error("Failed to load dashboard data", e);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [user]);

    // Chart Data with Premium Styling
    const radarData = currentStats ? {
        labels: ['Technical', 'Aptitude', 'Communication', 'Experience', 'Academics', 'Projects'],
        datasets: [
            {
                label: 'Your Skills',
                data: [
                    currentStats.technical_skill_score,
                    currentStats.entrance_exam_score,
                    currentStats.soft_skill_score,
                    Math.min(100, (currentStats.internship_count * 20)),
                    currentStats.cgpa * 10,
                    Math.min(100, currentStats.live_projects * 20),
                ],
                backgroundColor: 'rgba(56, 189, 248, 0.15)',
                borderColor: '#38bdf8',
                borderWidth: 2,
                pointBackgroundColor: '#38bdf8',
                pointBorderColor: '#0f172a',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 8,
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#38bdf8',
            },
            {
                label: 'Industry Benchmark',
                data: [85, 80, 75, 60, 80, 70],
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                borderColor: '#8b5cf6',
                borderWidth: 2,
                borderDash: [8, 4],
                pointRadius: 0,
            }
        ]
    } : null;

    const chartOptions = {
        scales: {
            r: {
                angleLines: { color: 'rgba(255, 255, 255, 0.08)' },
                grid: { color: 'rgba(255, 255, 255, 0.08)' },
                pointLabels: {
                    color: '#94a3b8',
                    font: { size: 13, family: 'Inter', weight: 500 as const }
                },
                ticks: {
                    display: false,
                    backdropColor: 'transparent',
                    stepSize: 20
                },
                suggestedMin: 0,
                suggestedMax: 100
            }
        },
        plugins: {
            legend: {
                position: 'bottom' as const,
                labels: {
                    color: '#94a3b8',
                    font: { family: 'Inter', size: 12 },
                    usePointStyle: true,
                    padding: 20
                }
            },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                titleColor: '#f8fafc',
                bodyColor: '#94a3b8',
                borderColor: 'rgba(255, 255, 255, 0.1)',
                borderWidth: 1,
                padding: 12,
                cornerRadius: 8
            }
        },
        maintainAspectRatio: false
    };

    const getWelcomeMsg = () => {
        const hr = new Date().getHours();
        if (hr < 12) return 'Good Morning';
        if (hr < 18) return 'Good Afternoon';
        return 'Good Evening';
    };

    const getPlacementStatus = () => {
        if (!currentStats) return { text: 'N/A', color: 'text-slate-400' };
        const score = currentStats.cgpa * 10 + currentStats.technical_skill_score * 0.4;
        if (score > 70) return { text: 'High', color: 'text-emerald-400' };
        if (score > 50) return { text: 'Medium', color: 'text-yellow-400' };
        return { text: 'Low', color: 'text-rose-400' };
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Hero Welcome Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600/20 via-purple-600/20 to-pink-600/20 p-8 border border-white/10"
            >
                {/* Animated Gradient Orbs */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-500/30 to-purple-500/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 animate-pulse" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-pink-500/20 to-orange-500/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />

                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-3">
                        <Sparkles className="h-5 w-5 text-yellow-400" />
                        <span className="text-sm font-medium text-yellow-400/80 uppercase tracking-wider">AI-Powered Insights</span>
                    </div>

                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 font-outfit">
                        {getWelcomeMsg()}, <span className="text-gradient">{user?.name || 'Guest'}</span>!
                    </h1>

                    <p className="text-slate-300 max-w-2xl text-lg leading-relaxed">
                        {currentStats
                            ? `Based on your profile analysis, you're in the top ${Math.max(5, Math.round(100 - (currentStats.cgpa * 9)))}% of candidates. Your placement probability is looking strong!`
                            : "Start your first analysis to unlock personalized AI insights and career recommendations."}
                    </p>

                    <div className="flex gap-4 mt-8">
                        <Link to="/analysis">
                            <button className="btn-gold flex items-center gap-2">
                                <span>Run Analysis</span>
                                <ArrowRight className="h-4 w-4" />
                            </button>
                        </Link>
                        <Link to="/profile">
                            <button className="btn-glass">Update Profile</button>
                        </Link>
                    </div>
                </div>
            </motion.div>

            {/* Stats Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-36 w-full rounded-2xl" />)}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        label="Placement Status"
                        value={getPlacementStatus().text}
                        icon={<Target className="h-6 w-6" />}
                        glowColor="emerald"
                        delay={0.1}
                    />
                    <StatCard
                        label="Technical Score"
                        value={currentStats?.technical_skill_score || '0'}
                        icon={<Zap className="h-6 w-6" />}
                        trend={{ value: 12, isPositive: true }}
                        glowColor="gold"
                        delay={0.15}
                    />
                    <StatCard
                        label="Soft Skills"
                        value={currentStats?.soft_skill_score || '0'}
                        icon={<TrendingUp className="h-6 w-6" />}
                        glowColor="purple"
                        delay={0.2}
                    />
                    <StatCard
                        label="Analyses Run"
                        value={profiles.length}
                        icon={<Activity className="h-6 w-6" />}
                        glowColor="blue"
                        delay={0.25}
                    />
                </div>
            )}

            {/* Chart & Activity Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Radar Chart */}
                <GlassCard className="col-span-2 min-h-[450px] flex flex-col" delay={0.3}>
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <Activity className="h-5 w-5 text-blue-400" />
                                Skill Radar Analysis
                            </h3>
                            <p className="text-sm text-slate-400 mt-1">Your skills vs industry benchmark</p>
                        </div>
                        {radarData && (
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                Live Data
                            </span>
                        )}
                    </div>

                    <div className="flex-1 relative min-h-[350px]">
                        {radarData ? (
                            <Radar data={radarData} options={chartOptions} />
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
                                <div className="w-20 h-20 rounded-2xl bg-slate-800/50 flex items-center justify-center mb-4">
                                    <Activity className="h-10 w-10 text-slate-600" />
                                </div>
                                <p className="text-slate-400 text-lg font-medium">No analysis data yet</p>
                                <p className="text-slate-500 text-sm mt-2">Complete your profile to see your skill radar</p>
                            </div>
                        )}
                    </div>
                </GlassCard>

                {/* Recent Activity */}
                <GlassCard className="col-span-1" glowColor="purple" delay={0.35}>
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-purple-400" />
                        Recent Activity
                    </h3>

                    {profiles.length > 0 ? (
                        <div className="space-y-3">
                            {profiles.slice(0, 5).map((p, i) => (
                                <motion.div
                                    key={p.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.4 + i * 0.05 }}
                                    className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all duration-300 cursor-pointer group"
                                >
                                    <div className="relative">
                                        <div className="h-3 w-3 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 shadow-[0_0_12px_rgba(96,165,250,0.6)]" />
                                        <div className="absolute inset-0 h-3 w-3 rounded-full bg-blue-400 animate-ping opacity-30" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-white truncate group-hover:text-blue-300 transition-colors">{p.name}</p>
                                        <p className="text-xs text-slate-500">{new Date(p.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                    </div>
                                    <span className="text-sm font-mono font-bold text-emerald-400">
                                        {p.cgpa ? `${(p.cgpa * 10).toFixed(0)}%` : '—'}
                                    </span>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <div className="w-16 h-16 rounded-2xl bg-slate-800/50 flex items-center justify-center mb-4">
                                <Activity className="h-8 w-8 text-slate-600" />
                            </div>
                            <p className="text-slate-400 font-medium">No activity yet</p>
                            <p className="text-slate-500 text-sm mt-1">Your analyses will appear here</p>
                        </div>
                    )}
                </GlassCard>
            </div>
        </div>
    );
};
