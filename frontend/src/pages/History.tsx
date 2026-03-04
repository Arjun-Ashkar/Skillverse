import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GlassCard } from '../components/ui/GlassCard';
import { useAuth } from '../hooks/useAuth';
import type { SavedProfile } from '../api';
import { getProfiles } from '../api';
import { FileText, Calendar, ChevronRight } from 'lucide-react';
import { Skeleton } from '../components/ui/Skeleton';

export const History = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [profiles, setProfiles] = useState<SavedProfile[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            try {
                if (user) {
                    console.log("Loading history for user:", user);
                    const data = await getProfiles();
                    console.log("Profiles loaded:", data);
                    setProfiles(data.profiles || []);
                } else {
                    console.log("No user found in useAuth");
                }
            } catch (e) {
                console.error("Failed to load history", e);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [user]);

    return (
        <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Analysis History</h1>
                <p className="text-slate-400">View your past profile snapshots and predictions.</p>
            </div>

            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full" />)}
                </div>
            ) : profiles.length > 0 ? (
                <div className="space-y-4">
                    {profiles.map((profile) => (
                        <GlassCard
                            key={profile.id}
                            onClick={() => navigate('/analysis', { state: { profileId: profile.id } })}
                            className="flex items-center gap-4 p-4 group hover:border-blue-500/30 cursor-pointer transition-all"
                        >
                            <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                                <FileText className="h-6 w-6 text-blue-400" />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-white text-lg group-hover:text-blue-300 transition-colors">
                                    {profile.name}
                                </h3>
                                <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                                    <span className="flex items-center gap-1">
                                        <Calendar className="h-3 w-3" />
                                        {new Date(profile.created_at).toLocaleDateString()}
                                    </span>
                                    {profile.cgpa && <span className="text-slate-400">CGPA: {profile.cgpa}</span>}
                                </div>
                            </div>
                            <div className="p-2 rounded-full hover:bg-white/5 transition-colors">
                                <ChevronRight className="h-5 w-5 text-slate-500 group-hover:text-white" />
                            </div>
                        </GlassCard>
                    ))}
                </div>
            ) : (
                <GlassCard className="p-12 text-center">
                    <p className="text-slate-500">No history available yet.</p>
                </GlassCard>
            )}
        </div>
    );
};
