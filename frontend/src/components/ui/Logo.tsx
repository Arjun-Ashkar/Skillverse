import { motion } from 'framer-motion';

interface LogoProps {
    size?: 'sm' | 'md' | 'lg' | 'xl';
    showText?: boolean;
    animate?: boolean;
}

const sizeClasses = {
    sm: { container: 'h-8 w-8', text: 'text-sm', subtext: 'text-[10px]' },
    md: { container: 'h-10 w-10', text: 'text-lg', subtext: 'text-xs' },
    lg: { container: 'h-14 w-14', text: 'text-2xl', subtext: 'text-sm' },
    xl: { container: 'h-20 w-20', text: 'text-4xl', subtext: 'text-base' },
};

export const Logo = ({ size = 'md', showText = true, animate = true }: LogoProps) => {
    const classes = sizeClasses[size];

    return (
        <div className="flex items-center gap-3">
            {/* Animated Logo Icon */}
            <motion.div
                className={`${classes.container} relative group`}
                whileHover={animate ? { scale: 1.1, rotate: 5 } : {}}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
            >
                {/* Outer Glow Ring */}
                <div className="absolute inset-[-3px] rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 opacity-70 blur-sm group-hover:opacity-100 transition-opacity" />

                {/* Main Container */}
                <div className="relative h-full w-full rounded-xl bg-gradient-to-br from-blue-500 via-purple-600 to-pink-500 p-[2px] overflow-hidden">
                    {/* Inner Background */}
                    <div className="h-full w-full rounded-[10px] bg-[#0a0f1a] flex items-center justify-center relative overflow-hidden">
                        {/* Animated Gradient Background */}
                        <motion.div
                            className="absolute inset-0 bg-gradient-to-br from-blue-600/30 via-purple-600/30 to-pink-600/30"
                            animate={animate ? {
                                backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
                            } : {}}
                            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                        />

                        {/* Sparkle Effects */}
                        <motion.div
                            className="absolute top-1 right-1 h-1 w-1 rounded-full bg-white"
                            animate={animate ? { opacity: [0, 1, 0], scale: [0.5, 1, 0.5] } : {}}
                            transition={{ duration: 2, repeat: Infinity, delay: 0 }}
                        />
                        <motion.div
                            className="absolute bottom-2 left-2 h-0.5 w-0.5 rounded-full bg-white"
                            animate={animate ? { opacity: [0, 1, 0], scale: [0.5, 1, 0.5] } : {}}
                            transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                        />
                        <motion.div
                            className="absolute top-2 left-1 h-0.5 w-0.5 rounded-full bg-cyan-400"
                            animate={animate ? { opacity: [0, 1, 0], scale: [0.5, 1, 0.5] } : {}}
                            transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                        />

                        {/* Logo Letters */}
                        <span className="relative z-10 font-bold text-white font-outfit tracking-tight">
                            SV
                        </span>

                        {/* Shine Effect */}
                        <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg]"
                            animate={animate ? { x: ['-100%', '200%'] } : {}}
                            transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                        />
                    </div>
                </div>

                {/* Pulse Ring */}
                {animate && (
                    <motion.div
                        className="absolute inset-0 rounded-xl border-2 border-blue-400/50"
                        animate={{ scale: [1, 1.2, 1.2], opacity: [0.5, 0, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    />
                )}
            </motion.div>

            {/* Text */}
            {showText && (
                <div className="flex flex-col">
                    <motion.span
                        className={`${classes.text} font-bold tracking-tight font-outfit`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <span className="text-white">Skill</span>
                        <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Verse</span>
                    </motion.span>
                    <motion.span
                        className={`${classes.subtext} text-slate-400 -mt-0.5 tracking-wider`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        AI Platform
                    </motion.span>
                </div>
            )}
        </div>
    );
};
