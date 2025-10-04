import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { Feedback } from '../../types';
import { SESSIONS_DATA } from '../../constants';
import { analyzeFeedback } from '../../services/geminiService';
import { downloadFeedbackAsCSV } from '../../utils/export';
import Button from '../ui/Button';

const StarIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-warning-amber" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>;

export interface ProcessedFeedback {
  overallAverage: number;
  totalFeedback: number;
  sessionAverages: { name: string; averageRating: number; id: string; }[];
  positiveThemes: { theme: string; count: number }[];
  negativeThemes: { theme: string; count: number }[];
}

const FeedbackSummarySkeleton = () => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 animate-pulse h-full">
        <div className="h-8 bg-gray-200 rounded w-3/4 mb-6"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
            <div className="md:col-span-1 space-y-4">
                <div className="h-10 bg-gray-200 rounded w-1/2"></div>
                <div className="h-24 bg-gray-200 rounded-lg"></div>
                <div className="h-6 bg-gray-200 rounded w-1/3 mt-4"></div>
                <div className="space-y-2">
                    <div className="h-8 bg-gray-200 rounded-full"></div>
                    <div className="h-8 bg-gray-200 rounded-full"></div>
                </div>
            </div>
            <div className="md:col-span-2 h-full">
                <div className="h-full bg-gray-200 rounded-lg"></div>
            </div>
        </div>
    </div>
);

const FeedbackSummary: React.FC = () => {
    const [feedbackList] = useLocalStorage<Feedback[]>('session_feedback', []);
    const [summaryData, setSummaryData] = useLocalStorage<ProcessedFeedback | null>('feedback_summary_cache', null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const feedbackHash = useMemo(() => {
        // Create a simple hash of the feedback list to detect changes
        return feedbackList.length > 0 ? JSON.stringify(feedbackList).length.toString() : 'empty';
    }, [feedbackList]);
    
    useEffect(() => {
        const processFeedback = async () => {
            const cachedHash = localStorage.getItem('feedback_summary_hash');
            if (summaryData && cachedHash === feedbackHash) {
                setIsLoading(false);
                return;
            }

            if (feedbackList.length === 0) {
                setSummaryData(null);
                setIsLoading(false);
                return;
            }
            
            setIsLoading(true);
            setError(null);
            
            try {
                // 1. Analyze themes with AI
                const commentsForAnalysis = feedbackList
                    .filter(f => f.comment && f.comment.trim())
                    .map(({ comment, rating }) => ({ comment, rating }));
                
                const analysisResult = await analyzeFeedback(commentsForAnalysis);

                // 2. Calculate stats
                const totalFeedback = feedbackList.length;
                const overallAverage = feedbackList.reduce((sum, f) => sum + f.rating, 0) / totalFeedback;

                const sessionRatings: { [key: string]: { ratings: number[], count: number } } = {};
                SESSIONS_DATA.forEach(s => { sessionRatings[s.id] = { ratings: [], count: 0 } });
                
                feedbackList.forEach(f => {
                    if (sessionRatings[f.sessionId]) {
                        sessionRatings[f.sessionId].ratings.push(f.rating);
                        sessionRatings[f.sessionId].count++;
                    }
                });

                const sessionAverages = SESSIONS_DATA.map(session => {
                    const data = sessionRatings[session.id];
                    const average = data.count > 0 ? data.ratings.reduce((a, b) => a + b, 0) / data.count : 0;
                    return {
                        id: session.id,
                        name: session.title.split(':')[0],
                        averageRating: parseFloat(average.toFixed(2)),
                    };
                });
                
                const processedData: ProcessedFeedback = {
                    overallAverage,
                    totalFeedback,
                    sessionAverages,
                    positiveThemes: analysisResult.positiveThemes,
                    negativeThemes: analysisResult.negativeThemes,
                };
                
                setSummaryData(processedData);
                localStorage.setItem('feedback_summary_hash', feedbackHash);
                
            } catch (e) {
                console.error(e);
                setError(e instanceof Error ? e.message : "An unknown error occurred during analysis.");
            } finally {
                setIsLoading(false);
            }
        };

        processFeedback();
    }, [feedbackList, feedbackHash, setSummaryData]);

    if (isLoading) return <FeedbackSummarySkeleton />;

    if (error) {
        return (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 h-full">
                <h2 className="text-2xl font-bold text-primary-blue mb-2">Conference Feedback Summary</h2>
                <p className="text-error-red">Could not load summary: {error}</p>
            </div>
        );
    }

    if (!summaryData || feedbackList.length === 0) {
        return (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 h-full">
                <h2 className="text-2xl font-bold text-primary-blue mb-2">Conference Feedback Summary</h2>
                <p className="text-text-muted">No feedback has been submitted yet. Check back later!</p>
            </div>
        );
    }
    
    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 h-full flex flex-col">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 flex-shrink-0">
                <h2 className="text-2xl font-bold text-primary-blue mb-2 sm:mb-0">Conference Feedback Summary</h2>
                <Button variant="ghost" onClick={() => downloadFeedbackAsCSV(summaryData)} aria-label="Download feedback summary as CSV">
                    <DownloadIcon /> Download Report
                </Button>
            </div>

            <div className="flex-grow grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-0">
                {/* Left Column: KPI and Themes */}
                <div className="lg:col-span-1 space-y-4">
                    <div>
                        <h3 className="text-lg font-semibold text-text-secondary">Overall Rating</h3>
                        <div className="flex items-center gap-2 mt-2">
                            <p className="text-4xl font-bold text-primary-blue">{summaryData.overallAverage.toFixed(2)}<span className="text-2xl text-text-muted">/5</span></p>
                            <StarIcon />
                        </div>
                        <p className="text-sm text-text-muted">Based on {summaryData.totalFeedback} submissions</p>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-text-secondary mb-2">Positive Themes</h3>
                        <div className="flex flex-wrap gap-2">
                            {summaryData.positiveThemes.map((theme, i) => (
                                <div key={i} className="flex items-center bg-success-green/10 text-green-800 text-sm font-medium px-3 py-1 rounded-full border border-success-green/30">
                                    {theme.theme} <span className="ml-2 bg-success-green/20 text-green-900 text-xs font-bold px-1.5 py-0.5 rounded-full">{theme.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                     <div>
                        <h3 className="text-lg font-semibold text-text-secondary mb-2">Areas for Improvement</h3>
                        <div className="flex flex-wrap gap-2">
                            {summaryData.negativeThemes.map((theme, i) => (
                                <div key={i} className="flex items-center bg-error-red/10 text-red-800 text-sm font-medium px-3 py-1 rounded-full border border-error-red/30">
                                    {theme.theme} <span className="ml-2 bg-error-red/20 text-red-900 text-xs font-bold px-1.5 py-0.5 rounded-full">{theme.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Chart */}
                <div className="lg:col-span-2 flex flex-col">
                    <h3 className="text-lg font-semibold text-text-secondary mb-2 flex-shrink-0">Average Ratings Per Session</h3>
                     <div className="w-full flex-grow">
                        <ResponsiveContainer>
                            <BarChart data={summaryData.sessionAverages} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis type="number" domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} />
                                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} interval={0} />
                                <Tooltip cursor={{ fill: 'rgba(239, 246, 255, 0.7)' }} contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '0.5rem' }} />
                                <Legend />
                                <Bar dataKey="averageRating" name="Avg. Rating" fill="#2563EB" barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default FeedbackSummary;