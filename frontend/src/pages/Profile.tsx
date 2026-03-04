import { useState, useEffect, useMemo } from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { useAuth } from '../hooks/useAuth';
import type { StudentProfile } from '../api';
import { uploadResume, saveProfile, loadProfile, getProfiles } from '../api';
import { Upload, Save, Check, BookOpen, Briefcase, Cpu, GraduationCap, Sparkles } from 'lucide-react';

// --- Sub-components moved OUTSIDE to prevent re-mounting/flickering ---

const InputSection = ({ title, icon: Icon, children }: any) => (
    <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-6 text-blue-400">
            <Icon className="h-5 w-5" />
            <h3 className="font-bold text-lg text-white">{title}</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {children}
        </div>
    </GlassCard>
);

const TextInput = ({ label, value, field, placeholder, onChange }: any) => (
    <div className="space-y-2">
        <label className="text-sm font-medium text-slate-400">{label}</label>
        <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(field, e.target.value)}
            className="input-premium w-full text-white"
            placeholder={placeholder}
        />
    </div>
);

const NumberInput = ({ label, value, field, min = 0, max = 100, step, onChange }: any) => {
    const [localValue, setLocalValue] = useState<string>(String(value ?? ''));

    // Sync local state when parent value changes (e.g. from API load)
    useEffect(() => {
        setLocalValue(String(value ?? ''));
    }, [value]);

    const handleBlur = () => {
        const parsed = parseFloat(localValue);
        if (isNaN(parsed) || localValue.trim() === '') {
            setLocalValue(String(min));
            onChange(field, min);
        } else {
            const clamped = Math.min(max, Math.max(min, parsed));
            setLocalValue(String(clamped));
            onChange(field, clamped);
        }
    };

    return (
        <div className="space-y-2">
            <label className="text-sm font-medium text-slate-400 flex justify-between">
                {label}
                <span className="text-xs text-slate-600">{min}–{max}</span>
            </label>
            <input
                type="number"
                value={localValue}
                onChange={(e) => {
                    setLocalValue(e.target.value);
                    const parsed = parseFloat(e.target.value);
                    if (!isNaN(parsed)) {
                        onChange(field, parsed);
                    }
                }}
                onBlur={handleBlur}
                className="input-premium w-full text-white font-mono"
                placeholder="0"
                min={min}
                max={max}
                step={step}
            />
        </div>
    );
};

export const Profile = () => {
    useAuth();
    const [profile, setProfile] = useState<StudentProfile>({
        cgpa: 0,
        ssc_percentage: 0,
        hsc_percentage: 0,
        degree_percentage: 0,
        entrance_exam_score: 0,
        technical_skill_score: 0,
        soft_skill_score: 0,
        internship_count: 0,
        live_projects: 0,
        work_experience_months: 0,
        certifications: 0,
        attendance_percentage: 0,
        backlogs: 0,
        extracurricular_activities: false,
        current_skills: [],
        degree: '',
        branch: '',
    });

    const [loading, setLoading] = useState(false);
    const [analyzingResume, setAnalyzingResume] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [newSkill, setNewSkill] = useState('');

    // Load initial data
    useEffect(() => {
        async function load() {
            try {
                const saved = await getProfiles();
                if (saved.profiles && saved.profiles.length > 0) {
                    const latest = await loadProfile(saved.profiles[0].id);
                    setProfile(prev => ({ ...prev, ...latest }));
                }
            } catch (e) {
                console.error("No existing profile loaded", e);
            }
        }
        load();
    }, []);

    // --- Dynamic Scoring Logic ---
    // Calculate a suggested technical score based on skills, projects, and certifications
    const suggestedScore = useMemo(() => {
        let score = 20; // Base score
        score += (profile.current_skills?.length || 0) * 3; // +3 per skill
        score += (profile.live_projects || 0) * 5; // +5 per project
        score += (profile.certifications || 0) * 7; // +7 per cert
        return Math.min(100, score);
    }, [profile.current_skills, profile.live_projects, profile.certifications]);

    const handleUpdateField = (field: keyof StudentProfile, value: any) => {
        setProfile(prev => ({ ...prev, [field]: value }));
    };

    const handleApplySmartScore = () => {
        handleUpdateField('technical_skill_score', suggestedScore);
    };

    const handleAddSkill = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && newSkill.trim()) {
            e.preventDefault();
            if (!profile.current_skills?.includes(newSkill.trim())) {
                const updatedSkills = [...(profile.current_skills || []), newSkill.trim()];
                setProfile(prev => ({ ...prev, current_skills: updatedSkills }));
                setNewSkill('');
            }
        }
    };

    const removeSkill = (skillToRemove: string) => {
        const updatedSkills = profile.current_skills?.filter(s => s !== skillToRemove) || [];
        setProfile(prev => ({ ...prev, current_skills: updatedSkills }));
    };

    const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.length) return;

        setAnalyzingResume(true);
        const file = e.target.files[0];

        try {
            const response = await uploadResume(file);
            if (response.success && response.extracted_profile) {
                setProfile(prev => ({
                    ...prev,
                    ...response.extracted_profile,
                    current_skills: response.extracted_profile.extracted_info?.skills_found || []
                }));
            }
        } catch (err) {
            alert("Failed to parse resume");
        } finally {
            setAnalyzingResume(false);
        }
    };

    const handleSave = async () => {
        try {
            setLoading(true);
            const profileToSave = {
                ...profile,
                year: Number(profile.year || 4),
            };
            await saveProfile('My Profile', profileToSave);
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3000);
        } catch (e: any) {
            console.error("Save error:", e);
            alert(`Failed to save profile: ${e.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-20">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Profile Studio</h1>
                    <p className="text-slate-400">Manage your academic and professional digital twin.</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={loading}
                    className="btn-gold flex items-center gap-2"
                >
                    {loading ? <div className="animate-spin h-4 w-4 border-2 border-black rounded-full border-t-transparent" /> : (saveSuccess ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />)}
                    {saveSuccess ? 'Saved' : 'Save Changes'}
                </button>
            </div>

            {/* Academic & Goals Section */}
            <InputSection title="Academic & Career Goals" icon={GraduationCap}>
                <TextInput label="Degree" value={profile.degree} field="degree" placeholder="e.g. B.Tech" onChange={handleUpdateField} />
                <TextInput label="Branch/Major" value={profile.branch} field="branch" placeholder="e.g. Computer Science" onChange={handleUpdateField} />
                <NumberInput label="Current Year" value={profile.year} field="year" max={4} onChange={handleUpdateField} />
                <TextInput label="Target Role" value={profile.target_role} field="target_role" placeholder="e.g. Software Engineer" onChange={handleUpdateField} />
            </InputSection>

            {/* Resume Scanner */}
            <GlassCard className="border-dashed border-2 border-slate-700 bg-slate-900/30">
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="h-16 w-16 rounded-full bg-blue-500/10 flex items-center justify-center mb-4 relative">
                        {analyzingResume ? (
                            <div className="absolute inset-0 border-4 border-blue-500 rounded-full animate-ping opacity-20" />
                        ) : null}
                        <Upload className={`h-8 w-8 ${analyzingResume ? 'text-blue-400 animate-pulse' : 'text-slate-400'}`} />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">
                        {analyzingResume ? 'Analyzing Resume...' : 'Auto-Fill from Resume'}
                    </h3>
                    <p className="text-slate-500 max-w-md mb-6">
                        Upload your CV (PDF/DOCX) to automatically extract skills, education, and formatting scores using our AI Parser.
                    </p>
                    <input
                        type="file"
                        id="resume-upload"
                        onChange={handleResumeUpload}
                        accept=".pdf,.docx"
                        className="hidden"
                        disabled={analyzingResume}
                    />
                    <label
                        htmlFor="resume-upload"
                        className={`btn-glass cursor-pointer ${analyzingResume ? 'opacity-50 pointer-events-none' : ''}`}
                    >
                        Select Document
                    </label>
                </div>
            </GlassCard>

            <div className="grid grid-cols-1 gap-8">
                <InputSection title="Academic Metrics" icon={BookOpen}>
                    <NumberInput label="CGPA (scale 10)" value={profile.cgpa} field="cgpa" min={0} max={10} step={0.1} onChange={handleUpdateField} />
                    <NumberInput label="SSC % (10th)" value={profile.ssc_percentage} field="ssc_percentage" onChange={handleUpdateField} />
                    <NumberInput label="HSC % (12th)" value={profile.hsc_percentage} field="hsc_percentage" onChange={handleUpdateField} />
                    <NumberInput label="Degree Avg %" value={profile.degree_percentage} field="degree_percentage" onChange={handleUpdateField} />
                    <NumberInput label="Current Backlogs" value={profile.backlogs} field="backlogs" min={0} max={20} onChange={handleUpdateField} />
                    <NumberInput label="Attendance %" value={profile.attendance_percentage} field="attendance_percentage" min={0} max={100} step={0.1} onChange={handleUpdateField} />
                </InputSection>

                <InputSection title="Skills & Aptitude" icon={Cpu}>
                    {/* Dynamic Skill Manager */}
                    <div className="col-span-1 md:col-span-2 space-y-3 mb-4">
                        <label className="text-sm font-medium text-slate-400">Technical Skills (Type & Enter to Add)</label>
                        <div className="flex flex-wrap gap-2 p-3 bg-black/20 rounded-xl border border-white/5 min-h-[60px]">
                            {profile.current_skills?.map((skill, i) => (
                                <span key={i} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500/20 text-blue-300 text-sm border border-blue-500/30">
                                    {skill}
                                    <button onClick={() => removeSkill(skill)} className="hover:text-white ml-1">×</button>
                                </span>
                            ))}
                            <input
                                type="text"
                                value={newSkill}
                                onChange={(e) => setNewSkill(e.target.value)}
                                onKeyDown={handleAddSkill}
                                className="bg-transparent border-none focus:ring-0 text-white min-w-[120px] text-sm"
                                placeholder="Add skill..."
                            />
                        </div>
                    </div>

                    <div className="col-span-1 md:col-span-2 space-y-4 p-4 rounded-xl bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-white/10">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-bold text-white flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-amber-400" />
                                Smart Technical Score
                            </label>
                            <button
                                onClick={handleApplySmartScore}
                                className="text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors uppercase tracking-wider"
                            >
                                Apply AI Score: {suggestedScore}
                            </button>
                        </div>
                        <div className="flex items-center gap-4">
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={profile.technical_skill_score}
                                onChange={(e) => handleUpdateField('technical_skill_score', parseInt(e.target.value))}
                                className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                            />
                            <span className="text-2xl font-bold text-white font-mono w-16 text-right">{profile.technical_skill_score}</span>
                        </div>
                        <p className="text-xs text-slate-400">
                            Based on your {profile.current_skills?.length || 0} skills, {profile.live_projects} projects, and {profile.certifications} certifications.
                        </p>
                    </div>

                    <NumberInput label="Aptitude Score" value={profile.entrance_exam_score} field="entrance_exam_score" onChange={handleUpdateField} />
                    <NumberInput label="Soft Skills" value={profile.soft_skill_score} field="soft_skill_score" onChange={handleUpdateField} />
                </InputSection>

                <InputSection title="Experience" icon={Briefcase}>
                    <NumberInput label="Internships Count" value={profile.internship_count} field="internship_count" max={10} onChange={handleUpdateField} />
                    <NumberInput label="Live Projects" value={profile.live_projects} field="live_projects" max={20} onChange={handleUpdateField} />
                    <NumberInput label="Work Exp (Months)" value={profile.work_experience_months} field="work_experience_months" max={60} onChange={handleUpdateField} />
                    <NumberInput label="Certifications" value={profile.certifications} field="certifications" max={20} onChange={handleUpdateField} />
                </InputSection>
            </div>
        </div>
    );
};
