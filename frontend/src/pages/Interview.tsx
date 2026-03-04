import { useState, useRef, useEffect } from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { useAuth } from '../hooks/useAuth';
import { Send, Bot, User, Play, Award, AlertCircle, Lightbulb, Loader2 } from 'lucide-react';
import { generateQuestions } from '../api';

/* --- Smart Interview Data Structure --- */
type QuestionData = {
    id: number;
    text: string;
    keywords: string[]; // Keywords expected in the answer
    minWordCount: number;
    concept: string;
};

// Fallback data in case API fails
const FALLBACK_DATA: Record<string, QuestionData[]> = {
    'Software Engineer': [
        {
            id: 1,
            text: "Can you explain the difference between a Process and a Thread?",
            keywords: ["shared memory", "resources", "lightweight", "overhead", "execution"],
            minWordCount: 15,
            concept: "OS Fundamentals"
        }
    ],
    // ... others can be added if needed, but the API handles fallbacks too
};

type AnalysisFeedback = {
    score: number; // 0-10
    message: string;
    missingKeywords: string[];
};

type Message = {
    id: string;
    sender: 'bot' | 'user';
    text: string;
    timestamp: Date;
    feedback?: AnalysisFeedback; // Only for user messages
};

export const Interview = () => {
    const { user } = useAuth();
    const [started, setStarted] = useState(false);
    const [role, setRole] = useState('Software Engineer');
    const [questions, setQuestions] = useState<QuestionData[]>([]);
    const [loadingQuestions, setLoadingQuestions] = useState(false);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState('');
    const [typing, setTyping] = useState(false);
    const [completed, setCompleted] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages, typing]);

    const addMessage = (sender: 'bot' | 'user', text: string, feedback?: AnalysisFeedback) => {
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            sender,
            text,
            timestamp: new Date(),
            feedback
        }]);
    };

    const analyzeAnswer = (answer: string, question: QuestionData): AnalysisFeedback => {
        const lowerAnswer = answer.toLowerCase();

        // 1. Check Length
        const wordCount = answer.trim().split(/\s+/).length;
        if (wordCount < question.minWordCount / 2) {
            return {
                score: 3,
                message: "This answer is too brief. Try to elaborate more.",
                missingKeywords: []
            };
        }

        // 2. Check Keywords
        const foundKeywords = question.keywords.filter(k => lowerAnswer.includes(k.toLowerCase()));
        // const score = Math.min(10, Math.ceil((foundKeywords.length / question.keywords.length) * 10) + 4); // Base score of 4 + matches

        if (foundKeywords.length === 0) {
            return {
                score: 4,
                message: "You missed key technical terms. Be more specific.",
                missingKeywords: question.keywords.slice(0, 2)
            };
        }

        if (foundKeywords.length < question.keywords.length / 2) {
            return {
                score: 7,
                message: "Good start, but you could go deeper.",
                missingKeywords: question.keywords.filter(k => !lowerAnswer.includes(k)).slice(0, 1)
            };
        }

        return {
            score: 9,
            message: "Excellent! You covered the core concepts well.",
            missingKeywords: []
        };
    };

    const handleStart = async () => {
        setLoadingQuestions(true);
        try {
            // Fetch dynamic questions
            const data = await generateQuestions(role);

            // Map API response to internal structure
            const mappedQuestions = data.questions.map((q: any, index: number) => ({
                id: index + 1,
                text: q.text,
                keywords: q.keywords,
                minWordCount: q.minWordCount || 20,
                concept: q.concept || "Technical Concept"
            }));

            setQuestions(mappedQuestions);
            setStarted(true);
            setTyping(true);

            setTimeout(() => {
                addMessage('bot', `Hello ${user?.name || 'Candidate'}! I am searching the web for real-time interview questions for ${role}...`);
                setTimeout(() => {
                    addMessage('bot', `I found ${mappedQuestions.length} relevant technical questions.`);
                    setTimeout(() => {
                        addMessage('bot', `First Question: ${mappedQuestions[0].text}`);
                        setTyping(false);
                    }, 1500);
                }, 1500);
            }, 1000);

        } catch (error) {
            console.error("Failed to fetch questions:", error);
            // Use fallback
            const fallback = FALLBACK_DATA[role] || FALLBACK_DATA['Software Engineer'];
            setQuestions(fallback);
            setStarted(true);
            addMessage('bot', "I couldn't connect to the live search, but I have some offline questions ready.");
            setTimeout(() => {
                addMessage('bot', `First Question: ${fallback[0].text}`);
            }, 1000);
        } finally {
            setLoadingQuestions(false);
        }
    };

    const handleSend = () => {
        if (!inputText.trim()) return;

        const currentQ = questions[currentQuestionIndex];

        // 1. Analyze User Answer immediately
        const analysis = analyzeAnswer(inputText, currentQ);

        // 2. Add User Message with Feedback
        addMessage('user', inputText, analysis);
        setInputText('');
        setTyping(true);

        // 3. Bot Logic for Response
        setTimeout(() => {
            // Adaptive Follow-up based on score
            let botResponse = "";
            let isNext = false;

            if (analysis.score < 5) {
                botResponse = `I noticed your answer was a bit brief. Specifically, try to mention terms like "${analysis.missingKeywords.join('" or "')}". Let's try the next one.`;
                isNext = true;
            } else if (analysis.score < 8) {
                botResponse = `Solid answer. To make it stronger, you could also touch on ${analysis.missingKeywords[0] || 'more edge cases'}. Moving on...`;
                isNext = true;
            } else {
                botResponse = `Great answer! That's exactly what we look for.`;
                isNext = true;
            }

            // Decide connection
            if (isNext) {
                if (currentQuestionIndex < questions.length - 1) {
                    const nextIndex = currentQuestionIndex + 1;
                    setCurrentQuestionIndex(nextIndex);
                    setTimeout(() => {
                        addMessage('bot', `${botResponse} ${questions[nextIndex].text}`);
                        setTyping(false);
                    }, 1000);
                } else {
                    setCompleted(true);
                    addMessage('bot', "That concludes the technical portion.");
                    setTimeout(() => {
                        addMessage('bot', "You demonstrated good potential. Review the real-time feedback bubbles above to improve your technical vocabulary.");
                        setTyping(false);
                    }, 1500);
                }
            }
        }, 1500);
    };

    if (!started) {
        return (
            <div className="max-w-4xl mx-auto p-6 animate-fade-in pb-20">
                <GlassCard className="p-12 text-center space-y-8 relative overflow-hidden">
                    {/* Background Glow */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl -z-10" />

                    <div className="h-28 w-28 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full flex items-center justify-center mx-auto relative border border-white/10">
                        {loadingQuestions ? (
                            <Loader2 className="h-14 w-14 text-blue-400 animate-spin" />
                        ) : (
                            <Bot className="h-14 w-14 text-blue-400" />
                        )}
                        {!loadingQuestions && <div className="absolute inset-0 border-2 border-blue-400/30 rounded-full animate-ping" style={{ animationDuration: '3s' }} />}
                    </div>

                    <div>
                        <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">AI Skills <span className="text-blue-400">Interviewer</span></h1>
                        <p className="text-xl text-slate-300 max-w-lg mx-auto leading-relaxed">
                            Experience a smart, keyword-aware mock interview.
                            <span className="block text-blue-300 text-sm mt-2 font-mono border border-blue-500/30 bg-blue-500/10 rounded-full py-1 px-3 w-fit mx-auto">
                                Now powered by Live Web Search
                            </span>
                        </p>
                    </div>

                    <div className="max-w-xs mx-auto text-left">
                        <label className="text-sm font-medium text-slate-400 mb-2 block uppercase tracking-wider">Target Role</label>
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            disabled={loadingQuestions}
                            className="input-premium w-full text-white bg-slate-900/80 border-slate-700 focus:border-blue-500"
                        >
                            {['Software Engineer', 'Data Scientist', 'Product Manager', 'DevOps Engineer', 'Full Stack Developer'].map(r => (
                                <option key={r} value={r}>{r}</option>
                            ))}
                        </select>
                    </div>

                    <button
                        onClick={handleStart}
                        disabled={loadingQuestions}
                        className="group relative px-8 py-4 bg-white text-slate-900 rounded-xl font-bold text-lg hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] transition-all mx-auto flex items-center gap-3 overflow-hidden disabled:opacity-70 disabled:cursor-wait"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 opacity-0 group-hover:opacity-10 transition-opacity" />
                        {loadingQuestions ? (
                            <>
                                <Loader2 className="h-5 w-5 animate-spin" />
                                Generating Questions...
                            </>
                        ) : (
                            <>
                                <Play className="h-5 w-5 fill-current" />
                                Start Live Session
                            </>
                        )}
                    </button>
                </GlassCard>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto h-[calc(100vh-140px)] flex flex-col p-4 md:p-0 pb-20 animate-fade-in">
            <GlassCard className="flex-1 flex flex-col overflow-hidden border-blue-500/20 shadow-2xl">
                {/* Header */}
                <div className="p-4 border-b border-white/5 flex justify-between items-center bg-black/40 backdrop-blur-md">
                    <div className="flex items-center gap-4">
                        <div className={`h-3 w-3 rounded-full ${completed ? 'bg-emerald-500' : 'bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]'}`} />
                        <div>
                            <h3 className="font-bold text-white text-lg">AI Logic Engine</h3>
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                                <span>{role}</span>
                                <span className="w-1 h-1 rounded-full bg-slate-600" />
                                <span className="text-blue-400">Live Web Data</span>
                            </div>
                        </div>
                    </div>
                    <div className="px-3 py-1 bg-white/5 rounded-full border border-white/10 text-xs font-mono text-slate-400">
                        Bot-v3.1.0 (Live)
                    </div>
                </div>

                {/* Chat Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`flex flex-col max-w-[85%] ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>

                                <div className={`flex items-start gap-4 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                                    <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 shadow-lg ${msg.sender === 'user' ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-white' : 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white'}`}>
                                        {msg.sender === 'user' ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
                                    </div>
                                    <div className={`p-5 rounded-3xl text-sm md:text-base leading-relaxed shadow-lg ${msg.sender === 'user'
                                        ? 'bg-slate-800 text-slate-100 rounded-tr-none border border-slate-700'
                                        : 'bg-white text-slate-800 rounded-tl-none'
                                        }`}>
                                        {msg.text}
                                    </div>
                                </div>

                                {/* Real-time Analysis Feedback Bubble */}
                                {msg.feedback && (
                                    <div className="mt-3 mr-14 bg-black/40 backdrop-blur-sm border border-white/10 p-3 rounded-xl animate-fade-in-up max-w-md">
                                        <div className="flex items-center gap-3 mb-1">
                                            <div className={`text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider ${msg.feedback.score >= 8 ? 'bg-emerald-500/20 text-emerald-400' :
                                                msg.feedback.score >= 5 ? 'bg-amber-500/20 text-amber-400' :
                                                    'bg-red-500/20 text-red-400'
                                                }`}>
                                                Rating: {msg.feedback.score}/10
                                            </div>
                                            <span className="text-xs text-slate-500 flex items-center gap-1">
                                                <Lightbulb className="h-3 w-3" /> AI Insight
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-300">{msg.feedback.message}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {typing && (
                        <div className="flex justify-start">
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-lg">
                                    <Bot className="h-5 w-5" />
                                </div>
                                <div className="bg-white p-4 rounded-3xl rounded-tl-none shadow-lg">
                                    <div className="flex gap-1.5">
                                        <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                                        <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                                        <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {completed && (
                        <div className="flex justify-center my-8">
                            <div className="glass-card p-8 rounded-2xl text-center max-w-md border-emerald-500/30 bg-emerald-900/10">
                                <div className="h-16 w-16 bg-gradient-to-br from-emerald-400 to-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl">
                                    <Award className="h-8 w-8" />
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-2">Session Complete</h3>
                                <p className="text-emerald-100/70 mb-6">You've completed the assessment. Review the feedback bubbles above to identify gaps in your technical vocabulary.</p>
                                <button
                                    onClick={() => {
                                        setStarted(false);
                                        setMessages([]);
                                        setCompleted(false);
                                        setCurrentQuestionIndex(0);
                                    }}
                                    className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-emerald-500/25"
                                >
                                    Start New Session
                                </button>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-6 bg-black/40 backdrop-blur-md border-t border-white/5">
                    <div className="relative max-w-4xl mx-auto">
                        <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && !typing && !completed && handleSend()}
                            placeholder={completed ? "Session ended." : typing ? "Bot is thinking..." : "Type your answer here..."}
                            disabled={typing || completed}
                            className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl py-5 pl-6 pr-16 text-white text-lg placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all shadow-inner"
                        />
                        <button
                            onClick={handleSend}
                            disabled={!inputText.trim() || typing || completed}
                            className="absolute right-3 top-3 p-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-blue-500/25"
                        >
                            <Send className="h-5 w-5" />
                        </button>
                    </div>
                    <div className="text-center mt-3">
                        <p className="text-xs text-slate-500">
                            <AlertCircle className="h-3 w-3 inline mr-1" />
                            AI analyzes your response for technical keywords and depth.
                        </p>
                    </div>
                </div>
            </GlassCard>
        </div>
    );
};
