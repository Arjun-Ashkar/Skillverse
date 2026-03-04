import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Logo } from '../components/ui/Logo';
import {
    Sparkles,
    ArrowRight,
    Brain,
    Target,
    TrendingUp,
    Zap,
    Shield,
    BarChart3,
    CheckCircle2,
    Play
} from 'lucide-react';

const features = [
    {
        icon: Brain,
        title: 'AI-Powered Analysis',
        description: 'Advanced ML models analyze your profile and predict placement probability with 95% accuracy.',
        color: 'from-blue-500 to-cyan-500'
    },
    {
        icon: Target,
        title: 'Personalized Roadmap',
        description: 'Get a custom 12-week learning plan tailored to your skills and career goals.',
        color: 'from-purple-500 to-pink-500'
    },
    {
        icon: TrendingUp,
        title: 'Skill Gap Analysis',
        description: 'Identify exactly which skills to improve for maximum placement impact.',
        color: 'from-emerald-500 to-teal-500'
    },
    {
        icon: BarChart3,
        title: 'Industry Benchmarks',
        description: 'Compare your profile against successful candidates in your target companies.',
        color: 'from-orange-500 to-yellow-500'
    },
];

const stats = [
    { value: '95%', label: 'Prediction Accuracy' },
    { value: '10K+', label: 'Students Analyzed' },
    { value: '500+', label: 'Placements Secured' },
    { value: '50+', label: 'Partner Companies' },
];

export const Landing = () => {
    return (
        <div className="min-h-screen bg-[#030712] text-white overflow-hidden">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[#030712]/80 border-b border-white/5">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Logo size="md" />
                    <div className="hidden md:flex items-center gap-8">
                        <a href="#features" className="text-sm text-slate-400 hover:text-white transition-colors">Features</a>
                        <a href="#how-it-works" className="text-sm text-slate-400 hover:text-white transition-colors">How it Works</a>
                        <a href="#stats" className="text-sm text-slate-400 hover:text-white transition-colors">Results</a>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link to="/login">
                            <button className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors">
                                Sign In
                            </button>
                        </Link>
                        <Link to="/login">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-5 py-2.5 text-sm font-semibold bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-shadow"
                            >
                                Get Started
                            </motion.button>
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center justify-center pt-20">
                {/* Animated Background */}
                <div className="absolute inset-0">
                    <motion.div
                        className="absolute top-1/4 left-1/4 w-[800px] h-[800px] bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-full blur-[150px]"
                        animate={{
                            x: [0, 100, 0],
                            y: [0, -50, 0],
                            scale: [1, 1.1, 1]
                        }}
                        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                    />
                    <motion.div
                        className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-gradient-to-tr from-pink-600/15 to-orange-600/15 rounded-full blur-[120px]"
                        animate={{
                            x: [0, -80, 0],
                            y: [0, 80, 0],
                            scale: [1, 0.9, 1]
                        }}
                        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                    />
                    <motion.div
                        className="absolute top-1/3 right-1/3 w-[400px] h-[400px] bg-gradient-to-r from-cyan-600/10 to-emerald-600/10 rounded-full blur-[100px]"
                        animate={{
                            x: [0, 60, 0],
                            y: [0, 100, 0],
                        }}
                        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
                    />
                </div>

                {/* Grid Pattern */}
                <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)', backgroundSize: '40px 40px' }} />

                <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
                    {/* Badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8"
                    >
                        <Sparkles className="h-4 w-4 text-yellow-400" />
                        <span className="text-sm text-slate-300">Powered by Advanced AI</span>
                    </motion.div>

                    {/* Headline */}
                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-5xl md:text-7xl font-bold font-outfit leading-tight mb-6"
                    >
                        Predict Your
                        <br />
                        <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                            Career Success
                        </span>
                    </motion.h1>

                    {/* Subheadline */}
                    <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
                    >
                        AI-powered placement prediction that analyzes your skills, experience, and academics
                        to give you a personalized roadmap for career success.
                    </motion.p>

                    {/* CTA Buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-4"
                    >
                        <Link to="/login">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="btn-gold flex items-center gap-2 text-base px-8 py-4"
                            >
                                <span>Start Free Analysis</span>
                                <ArrowRight className="h-5 w-5" />
                            </motion.button>
                        </Link>
                        <motion.a
                            href="#features"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="flex items-center gap-2 px-6 py-4 text-slate-300 hover:text-white transition-colors cursor-pointer"
                        >
                            <div className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center">
                                <Play className="h-4 w-4 ml-0.5" />
                            </div>
                            <span>See Features</span>
                        </motion.a>
                    </motion.div>

                    {/* Hero Visual */}
                    <motion.div
                        initial={{ opacity: 0, y: 60 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6, duration: 0.8 }}
                        className="mt-16 relative"
                    >
                        <div className="relative rounded-2xl border border-white/10 bg-gradient-to-b from-slate-900/50 to-slate-900/80 backdrop-blur-xl p-1 shadow-2xl shadow-blue-500/10">
                            <div className="rounded-xl bg-[#0a0f1a] p-8">
                                <div className="flex items-center gap-2 mb-6">
                                    <div className="h-3 w-3 rounded-full bg-rose-500" />
                                    <div className="h-3 w-3 rounded-full bg-yellow-500" />
                                    <div className="h-3 w-3 rounded-full bg-emerald-500" />
                                    <span className="ml-4 text-xs text-slate-500">SkillVerse AI Dashboard</span>
                                </div>
                                <div className="grid grid-cols-4 gap-4 mb-6">
                                    {['85%', '92', '78', '5'].map((val, i) => (
                                        <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5">
                                            <div className="text-2xl font-bold text-white">{val}</div>
                                            <div className="text-xs text-slate-500 mt-1">
                                                {['Placement', 'Technical', 'Soft Skills', 'Projects'][i]}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="h-32 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-white/5 flex items-center justify-center">
                                    <span className="text-slate-500 text-sm">Skill Radar Analysis</span>
                                </div>
                            </div>
                        </div>
                        {/* Floating Elements */}
                        <motion.div
                            className="absolute -top-4 -right-4 p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 backdrop-blur-xl"
                            animate={{ y: [0, -10, 0] }}
                            transition={{ duration: 3, repeat: Infinity }}
                        >
                            <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                        </motion.div>
                        <motion.div
                            className="absolute -bottom-4 -left-4 p-4 rounded-2xl bg-blue-500/20 border border-blue-500/30 backdrop-blur-xl"
                            animate={{ y: [0, 10, 0] }}
                            transition={{ duration: 4, repeat: Infinity }}
                        >
                            <Zap className="h-6 w-6 text-blue-400" />
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* Stats Section */}
            <section id="stats" className="py-20 border-y border-white/5 bg-white/[0.02]">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {stats.map((stat, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="text-center"
                            >
                                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">
                                    {stat.value}
                                </div>
                                <div className="text-sm text-slate-400">{stat.label}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-24">
                <div className="max-w-6xl mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-4xl md:text-5xl font-bold font-outfit mb-4">
                            Everything You Need to
                            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent"> Succeed</span>
                        </h2>
                        <p className="text-slate-400 max-w-2xl mx-auto">
                            Our AI platform provides comprehensive tools to analyze, improve, and track your placement readiness.
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-2 gap-6">
                        {features.map((feature, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                whileHover={{ y: -5 }}
                                className="p-8 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition-all group"
                            >
                                <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform`}>
                                    <feature.icon className="h-7 w-7 text-white" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                                <p className="text-slate-400 leading-relaxed">{feature.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24">
                <div className="max-w-4xl mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="relative p-12 rounded-3xl bg-gradient-to-br from-blue-600/20 via-purple-600/20 to-pink-600/20 border border-white/10 text-center overflow-hidden"
                    >
                        {/* Background Glow */}
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10" />
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-gradient-to-b from-blue-500/20 to-transparent rounded-full blur-3xl" />

                        <div className="relative z-10">
                            <Shield className="h-12 w-12 text-blue-400 mx-auto mb-6" />
                            <h2 className="text-3xl md:text-4xl font-bold font-outfit mb-4">
                                Ready to Predict Your Future?
                            </h2>
                            <p className="text-slate-400 mb-8 max-w-lg mx-auto">
                                Join thousands of students who have already discovered their placement potential with SkillVerse AI.
                            </p>
                            <Link to="/login">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="btn-gold text-base px-10 py-4"
                                >
                                    Get Started Free
                                </motion.button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 border-t border-white/5">
                <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
                    <Logo size="sm" />
                    <p className="text-sm text-slate-500">
                        © 2024 SkillVerse AI. All rights reserved.
                    </p>
                    <div className="flex items-center gap-6">
                        <a href="#features" className="text-sm text-slate-400 hover:text-white transition-colors">Features</a>
                        <a href="#stats" className="text-sm text-slate-400 hover:text-white transition-colors">Results</a>
                        <Link to="/login" className="text-sm text-slate-400 hover:text-white transition-colors">Sign In</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
};
