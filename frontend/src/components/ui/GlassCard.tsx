import { motion, type Variants, type HTMLMotionProps } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ReactNode } from 'react';

// Utility for merging tailwind classes
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface GlassCardProps extends HTMLMotionProps<'div'> {
    children: ReactNode;
    className?: string;
    hoverEffect?: boolean;
    glowColor?: 'blue' | 'purple' | 'gold' | 'emerald' | 'none';
    delay?: number;
}

const cardVariants: Variants = {
    hidden: {
        opacity: 0,
        y: 12,
    },
    visible: {
        opacity: 1,
        y: 0,
    }
};

const glowColors = {
    blue: 'hover:shadow-[0_0_40px_rgba(56,189,248,0.2)]',
    purple: 'hover:shadow-[0_0_40px_rgba(139,92,246,0.2)]',
    gold: 'hover:shadow-[0_0_40px_rgba(212,175,55,0.2)]',
    emerald: 'hover:shadow-[0_0_40px_rgba(52,211,153,0.2)]',
    none: ''
};

export const GlassCard = ({
    children,
    className,
    hoverEffect = true,
    glowColor = 'blue',
    delay = 0,
    ...props
}: GlassCardProps) => {
    return (
        <motion.div
            {...props}
            className={cn(
                "glass-card p-6 relative overflow-hidden group",
                hoverEffect && glowColors[glowColor],
                className
            )}
            whileHover={hoverEffect ? {
                y: -6,
                transition: { type: "spring", stiffness: 400, damping: 25 }
            } : {}}
        >
            {/* Gradient Border Glow */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                <div className="absolute inset-[-1px] bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-cyan-500/20 rounded-[21px]" />
            </div>

            {/* Top Shine Line */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Spotlight Sweep */}
            <div className="absolute top-0 left-[-100%] w-1/2 h-full bg-gradient-to-r from-transparent via-white/[0.07] to-transparent skew-x-[-25deg] transition-all duration-700 ease-out group-hover:left-[200%] pointer-events-none" />

            {/* Content */}
            <div className="relative z-10">
                {children}
            </div>
        </motion.div>
    );
};

// Premium Stat Card Variant
interface StatCardProps {
    label: string;
    value: string | number;
    icon: ReactNode;
    trend?: { value: number; isPositive: boolean };
    glowColor?: 'blue' | 'purple' | 'gold' | 'emerald';
    delay?: number;
}

export const StatCard = ({
    label,
    value,
    icon,
    trend,
    glowColor = 'blue',
    delay = 0
}: StatCardProps) => {
    const colorClasses = {
        blue: 'from-blue-500/20 to-cyan-500/20 text-blue-400',
        purple: 'from-purple-500/20 to-pink-500/20 text-purple-400',
        gold: 'from-yellow-500/20 to-orange-500/20 text-yellow-400',
        emerald: 'from-emerald-500/20 to-teal-500/20 text-emerald-400',
    };

    return (
        <motion.div
            whileHover={{ y: -6, scale: 1.02 }}
            className="stat-card"
        >
            {/* Icon Background Glow */}
            <div className={cn(
                "absolute top-4 right-4 w-16 h-16 rounded-full blur-2xl opacity-50",
                `bg-gradient-to-br ${colorClasses[glowColor].split(' ')[0]} ${colorClasses[glowColor].split(' ')[1]}`
            )} />

            <div className="relative z-10 flex items-start justify-between">
                <div className="flex flex-col gap-1">
                    <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                        {label}
                    </span>
                    <motion.span
                        className="text-4xl font-bold font-mono tracking-tight text-white"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                    >
                        {value}
                    </motion.span>
                    {trend && (
                        <div className={cn(
                            "flex items-center gap-1 text-xs font-medium mt-1",
                            trend.isPositive ? "text-emerald-400" : "text-rose-400"
                        )}>
                            <span>{trend.isPositive ? '↑' : '↓'}</span>
                            <span>{Math.abs(trend.value)}%</span>
                            <span className="text-slate-500">vs last</span>
                        </div>
                    )}
                </div>
                <div className={cn(
                    "p-3 rounded-xl bg-gradient-to-br",
                    colorClasses[glowColor]
                )}>
                    {icon}
                </div>
            </div>
        </motion.div>
    );
};
