import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
    Download,
    // Share2,
    AlertTriangle,
    RefreshCw,
    Brain,
    Activity,
    CheckCircle,
    XCircle,
    Briefcase,
    GraduationCap,
    ChevronRight,
    Search
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getProfiles, loadProfile, predictPlacement, searchCourses, type StudentProfile, type PredictionResponse, type CourseRecommendation } from '../api';
import { GlassCard } from '../components/ui/GlassCard';
import { Skeleton } from '../components/ui/Skeleton';

export const Analysis = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const printRef = useRef<HTMLDivElement>(null);

    // State
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [pdfError, setPdfError] = useState<string | null>(null);
    const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
    const [liveCourses, setLiveCourses] = useState<CourseRecommendation[]>([]);
    const [searchingCourses, setSearchingCourses] = useState(false);
    const [searchTopic, setSearchTopic] = useState<string>("");

    const handleDownloadPDF = async () => {
        if (!printRef.current) return;

        try {
            setDownloading(true);
            setPdfError(null);

            // Give React a moment to render any updates if needed
            await new Promise(resolve => setTimeout(resolve, 100));

            const canvas = await html2canvas(printRef.current, {
                scale: 2,
                useCORS: true,
                backgroundColor: '#ffffff', // Clean white background
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`SkillVerse-Analysis-${new Date().toISOString().split('T')[0]}.pdf`);
        } catch (err: any) {
            console.error("PDF generation failed", err);
            const msg = err?.message || String(err);
            setPdfError(`Error: ${msg}`);
        } finally {
            setDownloading(false);
        }
    };

    const runAnalysis = async () => {
        try {
            setLoading(true);
            setError(null);
            setPdfError(null);

            let targetId = location.state?.profileId;

            // If no ID passed, fetch latest
            if (!targetId) {
                const saved = await getProfiles();
                if (!saved.profiles || saved.profiles.length === 0) {
                    navigate('/profile');
                    return;
                }
                targetId = saved.profiles[0].id;
            }

            // Load specific profile
            const latestProfile = await loadProfile(targetId);

            // Step 3: Sanitize
            const sanitizedProfile: StudentProfile = {
                ...latestProfile,
                technical_skill_score: latestProfile.technical_skill_score || 0,
                soft_skill_score: latestProfile.soft_skill_score || 0,
                internship_count: latestProfile.internship_count || 0,
                live_projects: latestProfile.live_projects || 0,
                backlogs: latestProfile.backlogs || 0,
            };

            // Step 4: Predict
            const result = await predictPlacement(sanitizedProfile);
            setPrediction(result);

            // Step 5: Live Course Search
            if (result.explainable_insights.length > 0) {
                // Find the most negative factor, or default to first insight
                const negativeInsight = result.explainable_insights.find(i => i.impact === 'negative');
                const topic = negativeInsight ? negativeInsight.factor : result.explainable_insights[0].factor;

                // Construct a better search query
                const query = `${topic} interview preparation course`;
                setSearchTopic(topic);

                setSearchingCourses(true);
                // Non-blocking search
                searchCourses(query)
                    .then(data => {
                        console.log("Live courses found:", data);
                        setLiveCourses(data.courses || []);
                    })
                    .catch(e => console.error("Live course search failed", e))
                    .finally(() => setSearchingCourses(false));
            }

        } catch (e) {
            console.error("Analysis failed", e);
            const message = e instanceof Error ? e.message : "Failed to analyze profile";
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            runAnalysis();
        }
    }, [user, navigate, location.state]);

    if (loading) return (
        <div className="space-y-6 animate-pulse max-w-7xl mx-auto p-4">
            <div className="h-8 w-64 bg-slate-800 rounded mb-4"></div>
            <Skeleton className="h-48 w-full rounded-2xl" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        </div>
    );

    if (error) return (
        <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-4">
            <AlertTriangle className="h-12 w-12 text-red-400 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Analysis Failed</h3>
            <p className="text-slate-400 mb-6 max-w-md">{error}</p>
            <button onClick={runAnalysis} className="btn-gold flex items-center gap-2">
                <RefreshCw className="h-4 w-4" /> Retry Analysis
            </button>
        </div>
    );

    if (!prediction) return null;

    const { placement_summary, explainable_insights, course_recommendations, adaptive_roadmap } = prediction;
    const probabilityRaw = placement_summary.placement_probability_raw ?? 0;
    const ringColor = placement_summary.risk_level === 'High' ? 'text-red-500' :
        placement_summary.risk_level === 'Medium' ? 'text-amber-500' : 'text-emerald-500';

    return (
        <div className="space-y-8 animate-fade-in max-w-7xl mx-auto p-4 md:p-6 pb-20">
            {/* --- HIDDEN PRINTABLE SECTION (Strict HEX Colors for PDF) --- */}
            <div
                ref={printRef}
                style={{
                    position: 'fixed',
                    top: 0,
                    left: '-9999px',
                    width: '210mm',
                    minHeight: '297mm',
                    backgroundColor: '#ffffff',
                    color: '#000000',
                    padding: '40px',
                    fontFamily: 'sans-serif'
                }}
            >
                {/* Header */}
                <div style={{ borderBottom: '2px solid #e2e8f0', paddingBottom: '20px', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>Career Analysis Report</h1>
                        <p style={{ color: '#64748b', marginTop: '5px', fontSize: '14px' }}>Generated by SkillVerse AI • {new Date().toLocaleDateString()}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#2563eb' }}>{placement_summary.placement_probability}</div>
                        <div style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Success Probability</div>
                    </div>
                </div>

                {/* Content Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', marginBottom: '40px' }}>

                    {/* Key Factors */}
                    <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ color: '#3b82f6', fontSize: '20px' }}>•</span> Key Factors
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {explainable_insights.map((insight, i) => (
                                <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                    <span style={{
                                        color: insight.impact === 'positive' ? '#10b981' : '#ef4444',
                                        fontWeight: 'bold',
                                        fontSize: '18px',
                                        lineHeight: '1'
                                    }}>
                                        {insight.impact === 'positive' ? '✓' : '×'}
                                    </span>
                                    <div>
                                        <div style={{ fontWeight: '600', color: '#334155', fontSize: '14px' }}>{insight.factor}</div>
                                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{insight.explanation}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Roadmap */}
                    <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ color: '#f59e0b', fontSize: '20px' }}>•</span> Strategic Roadmap
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {Object.entries(adaptive_roadmap.weekly_plan).slice(0, 3).map(([week, plan], i) => (
                                <div key={i} style={{ borderLeft: '4px solid #fbbf24', paddingLeft: '15px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#d97706', textTransform: 'uppercase', marginBottom: '4px' }}>{week}</div>
                                    <div style={{ fontWeight: 'bold', color: '#334155', fontSize: '14px', marginBottom: '4px' }}>{plan.focus}</div>
                                    <div style={{ fontSize: '12px', color: '#64748b' }}>{plan.tasks[0]}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Courses */}
                <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ color: '#ec4899', fontSize: '20px' }}>•</span> Recommended Coursework
                    </h3>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f1f5f9', color: '#64748b' }}>
                                <th style={{ padding: '10px', textAlign: 'left', borderRadius: '6px 0 0 6px' }}>Course Name</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Platform</th>
                                <th style={{ padding: '10px', textAlign: 'left', borderRadius: '0 6px 6px 0' }}>Relevance</th>
                            </tr>
                        </thead>
                        <tbody>
                            {course_recommendations.slice(0, 5).map((course, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{ padding: '10px', fontWeight: '500', color: '#334155' }}>{course.course_name}</td>
                                    <td style={{ padding: '10px', color: '#64748b' }}>{course.platform}</td>
                                    <td style={{ padding: '10px', color: '#2563eb', fontWeight: 'bold' }}>{course.placement_relevance}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- VISIBLE UI (Unchanged) --- */}

            {/* Header Summary */}
            <GlassCard className="relative overflow-hidden bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border-indigo-500/30">
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 p-6">
                    <div className="w-full md:w-2/3">
                        <div className="flex items-center gap-3 mb-3">
                            <Brain className="h-6 w-6 text-purple-400" />
                            <h2 className="text-sm font-bold tracking-widest uppercase text-purple-300">AI Prediction Model v2.1</h2>
                        </div>
                        <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
                            {placement_summary.placement_probability} <span className="text-2xl opacity-60 font-normal">Success Probability</span>
                        </h1>
                        <p className="text-indigo-200 opacity-90 text-lg leading-relaxed max-w-2xl">
                            Based on your profile, you have a <strong className={placement_summary.risk_level === 'Low' ? 'text-emerald-300' : 'text-amber-300'}>{placement_summary.risk_level} Risk</strong> profile.
                            <br />
                            <span className="text-sm mt-2 block opacity-80">{prediction.final_guidance}</span>
                        </p>

                        <div className="flex flex-col gap-2 mt-6">
                            <div className="flex gap-4">
                                <button
                                    onClick={handleDownloadPDF}
                                    disabled={downloading}
                                    className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-semibold flex items-center gap-2 transition-all border border-white/10"
                                >
                                    {downloading ? (
                                        <>
                                            <div className="animate-spin h-3 w-3 border-2 border-white rounded-full border-t-transparent" />
                                            Generating Report...
                                        </>
                                    ) : (
                                        <>
                                            <Download className="h-4 w-4" />
                                            Download PDF Report
                                        </>
                                    )}
                                </button>
                            </div>
                            {pdfError && (
                                <p className="text-red-400 text-sm flex items-center gap-1 font-mono bg-red-500/10 p-2 rounded">
                                    <AlertTriangle className="h-3 w-3 shrink-0" />
                                    {pdfError}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Gauge Visualization */}
                    <div className="relative h-40 w-40 md:h-48 md:w-48 flex items-center justify-center flex-shrink-0">
                        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                            <circle className="text-slate-700/50" strokeWidth="8" stroke="currentColor" fill="transparent" r="40" cx="50" cy="50" />
                            <circle
                                className={`${ringColor} transition-all duration-1000 ease-out`}
                                strokeWidth="8"
                                strokeDasharray={251.2}
                                strokeDashoffset={251.2 - (251.2 * probabilityRaw) / 100}
                                strokeLinecap="round"
                                stroke="currentColor"
                                fill="transparent"
                                r="40"
                                cx="50"
                                cy="50"
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-3xl md:text-4xl font-bold text-white">{Math.round(probabilityRaw)}%</span>
                            <span className="text-[10px] uppercase tracking-wider text-slate-400 mt-1">Ready</span>
                        </div>
                    </div>
                </div>
            </GlassCard>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Key Insights */}
                <section className="space-y-4">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Activity className="h-5 w-5 text-blue-400" />
                        Key Factors
                    </h3>
                    <div className="space-y-3">
                        {explainable_insights.map((insight, i) => (
                            <GlassCard key={i} className="flex items-start gap-4 p-4 hover:bg-white/5 transition-colors group">
                                <div className={`mt-1 p-1.5 rounded-full shrink-0 ${insight.impact === 'positive' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                                    {insight.impact === 'positive' ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-200 group-hover:text-white transition-colors">{insight.factor}</h4>
                                    <p className="text-sm text-slate-400 leading-snug mt-1">{insight.explanation}</p>
                                </div>
                            </GlassCard>
                        ))}
                    </div>
                </section>

                {/* Adaptive Roadmap */}
                <section className="space-y-4">
                    <div className="flex items-baseline justify-between">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                            <Briefcase className="h-5 w-5 text-amber-400" />
                            Adaptive Roadmap
                        </h3>
                        <span className="text-sm font-mono text-amber-400/80 bg-amber-400/10 px-2 py-1 rounded">
                            {adaptive_roadmap.duration}
                        </span>
                    </div>

                    <div className="space-y-3">
                        {Object.entries(adaptive_roadmap.weekly_plan).map(([week, plan], i) => (
                            <GlassCard key={i} className="p-5 border-l-4 border-l-amber-400 hover:translate-x-1 transition-transform">
                                <h4 className="font-bold text-amber-400 text-xs uppercase mb-2 tracking-wider">{week}</h4>
                                <h5 className="font-bold text-lg text-white mb-3">{plan.focus}</h5>
                                <ul className="space-y-2">
                                    {plan.tasks.slice(0, 3).map((task, j) => (
                                        <li key={j} className="text-sm text-slate-300 flex items-start gap-2">
                                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500/50 mt-1.5 shrink-0" />
                                            <span className="leading-relaxed">{task}</span>
                                        </li>
                                    ))}
                                </ul>
                            </GlassCard>
                        ))}
                    </div>
                </section>
            </div>

            {/* Recommended Courses */}
            <section className="space-y-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-pink-400" />
                    Recommended Learning
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {course_recommendations.map((course, i) => (
                        <a
                            key={i}
                            href={course.url || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block"
                        >
                            <GlassCard className="flex flex-col p-6 h-full group cursor-pointer hover:border-pink-500/40 hover:shadow-lg hover:shadow-pink-500/10 active:scale-[0.98] transition-all">
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="text-xs font-bold text-pink-400 uppercase tracking-wider">{course.platform || 'Online'}</div>
                                        <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-400 border border-slate-700">
                                            {course.difficulty}
                                        </span>
                                    </div>
                                    <h4 className="font-bold text-white text-lg mb-3 leading-tight group-hover:text-pink-300 transition-colors line-clamp-2">
                                        {course.course_name}
                                    </h4>
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        {course.skills_covered.slice(0, 3).map((s, k) => (
                                            <span key={k} className="px-2 py-1 rounded-md bg-white/5 text-xs text-slate-300 border border-white/5">
                                                {s}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between text-sm">
                                    <span className="text-slate-500 font-medium">{course.placement_relevance} Match</span>
                                    <span className="text-pink-400 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                                        Start Learning <ChevronRight className="h-4 w-4" />
                                    </span>
                                </div>
                            </GlassCard>
                        </a>
                    ))}
                </div>
            </section>

            {/* Live Web Courses */}
            {(searchingCourses || liveCourses.length > 0) && (
                <section className="space-y-4 pt-8 border-t border-white/10">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                            <Search className="h-5 w-5 text-cyan-400" />
                            Live Learning Resources
                        </h3>
                        {searchTopic && (
                            <span className="text-xs text-slate-400">
                                Based on your need to improve: <span className="text-cyan-400">{searchTopic}</span>
                            </span>
                        )}
                    </div>

                    {searchingCourses ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 w-full" />)}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {liveCourses.map((course, i) => (
                                <a
                                    key={i}
                                    href={course.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block"
                                >
                                    <GlassCard
                                        glowColor="emerald"
                                        className="flex flex-col p-5 h-full group cursor-pointer hover:border-cyan-500/40 hover:shadow-lg hover:shadow-cyan-500/10 active:scale-[0.98] transition-all"
                                    >
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-900/30 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider">
                                                    LIVE WEB
                                                </span>
                                                <div className="text-xs font-medium text-slate-400">{course.platform}</div>
                                            </div>
                                            <h4 className="font-bold text-white text-md mb-2 leading-tight group-hover:text-cyan-300 transition-colors line-clamp-2">
                                                {course.course_name}
                                            </h4>
                                        </div>
                                        <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-sm">
                                            <span className="text-cyan-400 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform ml-auto">
                                                View Resource <ChevronRight className="h-4 w-4" />
                                            </span>
                                        </div>
                                    </GlassCard>
                                </a>
                            ))}
                        </div>
                    )}
                </section>
            )}
        </div>
    );
};
