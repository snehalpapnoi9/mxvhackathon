import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../../contexts/UserContext';
import { DYNAMIC_SESSIONS_DATA } from '../../constants';

const ClockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-primary-blue-light" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const NextSession: React.FC = () => {
    const { user } = useUser();
    const [displayData, setDisplayData] = useState<{
        title: string | null;
        countdown: string;
        status: 'loading' | 'active' | 'completed';
    }>({
        title: null,
        countdown: '00:00',
        status: 'loading'
    });

    useEffect(() => {
        if (!user?.loginTimestamp) {
            setDisplayData({
                title: 'Session information unavailable.',
                countdown: '',
                status: 'completed'
            });
            return;
        }

        const conferenceStartTime = new Date(user.loginTimestamp);

        const scheduledSessions: { id: string; title: string; duration: number; startTime: Date; endTime: Date; }[] = [];
        let cumulativeTime = conferenceStartTime.getTime();

        for (const session of DYNAMIC_SESSIONS_DATA) {
            const startTime = new Date(cumulativeTime);
            const endTime = new Date(startTime.getTime() + session.duration * 60 * 1000);
            scheduledSessions.push({ ...session, startTime, endTime });
            cumulativeTime = endTime.getTime();
        }

        const timer = setInterval(() => {
            const now = new Date();
            const nextSession = scheduledSessions.find(s => s.startTime > now);

            if (nextSession) {
                const timeLeft = nextSession.startTime.getTime() - now.getTime();
                
                if (timeLeft > 0) {
                    const minutes = Math.floor(timeLeft / (1000 * 60));
                    const seconds = Math.floor((timeLeft / 1000) % 60);
                    
                    setDisplayData({
                        title: nextSession.title,
                        countdown: `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
                        status: 'active'
                    });
                }
            } else {
                setDisplayData({
                    title: null,
                    countdown: '',
                    status: 'completed'
                });
                clearInterval(timer);
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [user?.loginTimestamp]);

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 h-full flex flex-col justify-center">
             <h3 className="text-xl font-bold text-primary-blue mb-4">Next Session Starting In</h3>
             <AnimatePresence mode="wait">
                {displayData.status === 'loading' && (
                    <div className="animate-pulse">
                        <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
                        <div className="h-12 bg-gray-200 rounded w-1/2"></div>
                    </div>
                )}
                {displayData.status === 'active' && displayData.title && (
                    <motion.div
                        key={displayData.title}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                    >
                        <p className="text-lg font-semibold text-text-secondary text-amber-600">{displayData.title}</p>
                        <div className="flex items-center mt-3 gap-3">
                            <ClockIcon />
                            <p className="text-5xl font-bold text-primary-blue-dark tracking-wider font-mono" aria-live="polite">{displayData.countdown}</p>
                        </div>
                    </motion.div>
                )}
                {displayData.status === 'completed' && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                         <p className="text-lg font-semibold text-text-secondary">
                            {displayData.title || 'All sessions concluded. Thank you for attending!'}
                        </p>
                    </motion.div>
                )}
             </AnimatePresence>
        </div>
    );
};

export default NextSession;