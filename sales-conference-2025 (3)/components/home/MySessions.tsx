import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SESSIONS_DATA, POLLS_DATA } from '../../constants';
import { Session, Feedback } from '../../types';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { sendFeedbackData } from '../../services/webhookService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import Card from '../ui/Card';

// --- Icons ---
const StarIcon = ({ filled, color, onClick }: { filled: boolean; color?: string, onClick?: () => void }) => <svg onClick={onClick} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill={filled ? (color || "currentColor") : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="cursor-pointer transition-transform transform hover:scale-110"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>;
const PollsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-blue" viewBox="0 0 20 20" fill="currentColor"><path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" /></svg>;

// --- Helper to parse time ---
const parseSessionTime = (timeString: string) => {
    const [startTime, ] = timeString.split(' - ');
    const [time, modifier] = startTime.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    if (modifier === 'PM' && hours < 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;
    const date = new Date("2025-03-15T00:00:00"); // Hardcoded event date
    date.setHours(hours, minutes, 0, 0);
    return date;
};

// --- Countdown Timer ---
const CountdownTimer: React.FC<{ targetDate: Date }> = ({ targetDate }) => {
    const calculateTimeLeft = () => {
        const difference = +targetDate - +new Date();
        let timeLeft: { [key: string]: number } = {};
        if (difference > 0) {
            timeLeft = {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60),
            };
        }
        return timeLeft;
    };

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    useEffect(() => {
        const timer = setTimeout(() => setTimeLeft(calculateTimeLeft()), 1000);
        return () => clearTimeout(timer);
    });

    const timerComponents = Object.entries(timeLeft).map(([interval, value]) => (
        <div key={interval} className="text-center">
            <div className="text-4xl font-bold bg-white/10 p-3 rounded-lg tabular-nums">
                {String(value).padStart(2, '0')}
            </div>
            <span className="block mt-2 text-xs uppercase tracking-wider">{interval}</span>
        </div>
    ));

    return (
        <div className="flex space-x-4 text-white">
            {timerComponents.length ? timerComponents : <span className="text-2xl font-semibold">This session is starting soon!</span>}
        </div>
    );
};

// --- Next Up Card ---
const NextUpCard: React.FC<{ session: Session }> = ({ session }) => {
    const targetDate = parseSessionTime(session.time);

    return (
        <div className="bg-gradient-to-r from-primary-blue to-blue-800 p-8 rounded-lg shadow-xl text-white mb-8">
            <h2 className="text-3xl font-bold">Next Up: {session.title}</h2>
            <p className="mt-2 text-lg opacity-90">With {session.speaker} at {session.venue}</p>
            <div className="mt-6">
                <CountdownTimer targetDate={targetDate} />
            </div>
        </div>
    );
};

// --- Feedback Form ---
const FeedbackForm: React.FC<{ session: Session }> = ({ session }) => {
    const [feedbackList, setFeedbackList] = useLocalStorage<Feedback[]>('session_feedback', []);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const hasSubmitted = useMemo(() => feedbackList.some(f => f.sessionId === session.id), [feedbackList, session.id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (rating === 0) {
            toast.error('Please provide a rating.');
            return;
        }
        const newFeedback: Feedback = { sessionId: session.id, rating, comment };
        
        await sendFeedbackData(newFeedback);
        setFeedbackList([...feedbackList, newFeedback]);
    };

    if (hasSubmitted) {
        return <div className="p-4 bg-green-100 text-green-800 rounded-md text-center">Thank you for your feedback!</div>;
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Your Rating</label>
                <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map(star => (
                        <span key={star}>
                            <StarIcon filled={star <= rating} onClick={() => setRating(star)} color="#F59E0B" />
                        </span>
                    ))}
                </div>
            </div>
            <div>
                <label htmlFor={`comment-${session.id}`} className="block text-sm font-medium text-gray-700">Comments (optional)</label>
                <textarea id={`comment-${session.id}`} value={comment} onChange={(e) => setComment(e.target.value)} rows={3}
                    className="mt-1 block w-full rounded-md border-border-default shadow-sm focus:border-primary-blue focus:shadow-focus sm:text-sm"
                    placeholder="What did you like or think could be improved?"
                />
            </div>
            <Button type="submit">Submit Feedback</Button>
        </form>
    );
};

// --- Session Card ---
const SessionCard: React.FC<{ session: Session }> = ({ session }) => {
    const [showFeedback, setShowFeedback] = useState(false);
    return (
        <Card>
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-xl font-bold text-primary-blue">{session.title}</h3>
                    <p className="text-text-secondary mt-1">{session.speaker}</p>
                    <p className="text-sm text-text-muted mt-2">{session.time} @ {session.venue}</p>
                </div>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    session.status === 'Live' ? 'bg-red-100 text-red-800' : 
                    session.status === 'Completed' ? 'bg-gray-200 text-gray-700' : 
                    'bg-blue-100 text-blue-800'}`
                }>
                    {session.status}
                </span>
            </div>
            <p className="mt-4 text-text-primary">{session.description}</p>
            {session.status === 'Completed' && (
                <div className="mt-4">
                    <Button variant="ghost" onClick={() => setShowFeedback(!showFeedback)}>
                        {showFeedback ? 'Hide Feedback' : 'Leave Feedback'}
                    </Button>
                    <AnimatePresence>
                        {showFeedback && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                                <div className="pt-4 border-t mt-4">
                                    <FeedbackForm session={session} />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            )}
        </Card>
    );
};

// --- Polls ---
const PollsSection: React.FC = () => {
    const [votes, setVotes] = useLocalStorage<{ [key: string]: string }>('poll_votes', {});
    
    const handleVote = (pollId: string, optionId: string) => {
        setVotes(prev => ({ ...prev, [pollId]: optionId }));
        toast.success('Your vote has been cast!');
    };

    const COLORS = ['#1E3A8A', '#1D4ED8', '#10B981', '#F59E0B'];

    return (
        <Card>
            <h2 className="text-2xl font-bold mb-4 text-primary-blue flex items-center"><PollsIcon /> <span className="ml-2">Live Polls</span></h2>
            <div className="space-y-6">
                {POLLS_DATA.map(poll => {
                    const userVote = votes[poll.id];
                    const pollResults = poll.options.map(opt => ({ 
                        name: opt.text, 
                        votes: (Math.floor(Math.random() * 50) + 10) + (userVote === opt.id ? 1 : 0) 
                    }));

                    return (
                        <div key={poll.id} className="border-t pt-4 first:border-t-0">
                            <h3 className="font-semibold text-lg">{poll.question}</h3>
                            <p className="text-sm text-text-muted mb-2">For: {SESSIONS_DATA.find(s => s.id === poll.sessionId)?.title}</p>
                            {!userVote ? (
                                <div className="space-y-2 mt-2">
                                    {poll.options.map(option => (
                                        <button key={option.id} onClick={() => handleVote(poll.id, option.id)}
                                            className="w-full text-left p-3 border rounded-md hover:bg-gray-100 transition-colors">
                                            {option.text}
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="mt-4">
                                    <p className="text-sm font-semibold mb-2">You voted for: <span className="text-primary-blue">{poll.options.find(o => o.id === userVote)?.text}</span></p>
                                    <div style={{ width: '100%', height: 200 }}>
                                        <ResponsiveContainer>
                                            <BarChart data={pollResults} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                                                <XAxis type="number" hide />
                                                <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 12 }} interval={0} />
                                                <Tooltip cursor={{fill: 'rgba(249, 250, 251, 0.7)'}}/>
                                                <Bar dataKey="votes" fill="#8884d8" barSize={20}>
                                                    {pollResults.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </Card>
    );
};

// --- Main Component ---
const MySessions: React.FC = () => {
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 60000); // Update every minute
        return () => clearInterval(timer);
    }, []);

    const { nextSession, upcomingSessions } = useMemo(() => {
        const sortedSessions = SESSIONS_DATA
            .map(s => ({ ...s, startTime: parseSessionTime(s.time) }))
            .sort((a, b) => a.startTime.getTime() - b.startTime.getTime());

        const next = sortedSessions.find(s => s.startTime > now) || null;
        const upcoming = sortedSessions.filter(s => s !== next);
        
        return { nextSession: next, upcomingSessions: upcoming };
    }, [now]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                {nextSession && <NextUpCard session={nextSession} />}
                <div>
                    <h2 className="text-2xl font-bold mb-4 text-primary-blue">
                        {nextSession ? 'Later Today' : 'All Sessions'}
                    </h2>
                    <div className="space-y-6">
                        {upcomingSessions.map(session => <SessionCard key={session.id} session={session} />)}
                    </div>
                </div>
            </div>
            <div className="space-y-8">
                <PollsSection />
            </div>
        </div>
    );
};

export default MySessions;