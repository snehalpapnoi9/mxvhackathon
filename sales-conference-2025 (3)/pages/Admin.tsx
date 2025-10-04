import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Feedback } from '../types';
import { SESSIONS_DATA } from '../constants';
import Button from '../components/ui/Button';

const Admin: React.FC = () => {
    const [feedbackList] = useLocalStorage<Feedback[]>('session_feedback', []);
    const navigate = useNavigate();

    const analyticsData = useMemo(() => {
        const sessionRatings: { [key: string]: { ratings: number[], count: number } } = {};

        SESSIONS_DATA.forEach(session => {
            sessionRatings[session.id] = { ratings: [], count: 0 };
        });

        feedbackList.forEach(feedback => {
            if (sessionRatings[feedback.sessionId]) {
                sessionRatings[feedback.sessionId].ratings.push(feedback.rating);
                sessionRatings[feedback.sessionId].count++;
            }
        });

        const chartData = SESSIONS_DATA.map(session => {
            const data = sessionRatings[session.id];
            const average = data.count > 0 ? data.ratings.reduce((a, b) => a + b, 0) / data.count : 0;
            return {
                name: session.title.split(':')[0], // Shorten name for chart
                averageRating: parseFloat(average.toFixed(2)),
                feedbackCount: data.count,
            };
        });

        const overallAverage = feedbackList.length > 0 ? feedbackList.reduce((sum, f) => sum + f.rating, 0) / feedbackList.length : 0;
        
        return { chartData, overallAverage: overallAverage.toFixed(2), totalFeedback: feedbackList.length };
    }, [feedbackList]);
    
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 md:p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-primary-blue">Leadership Summary</h1>
                    <Button onClick={() => navigate('/')} variant="secondary">Back to Dashboard</Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-lg shadow-md text-center">
                        <h3 className="text-lg font-semibold text-gray-500">Overall Average Rating</h3>
                        <p className="text-4xl font-bold text-primary-blue mt-2">{analyticsData.overallAverage}</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-md text-center">
                        <h3 className="text-lg font-semibold text-gray-500">Total Feedback Entries</h3>
                        <p className="text-4xl font-bold text-primary-blue mt-2">{analyticsData.totalFeedback}</p>
                    </div>
                     <div className="bg-white p-6 rounded-lg shadow-md text-center">
                        <h3 className="text-lg font-semibold text-gray-500">Most Rated Session</h3>
                        <p className="text-2xl font-bold text-primary-blue mt-2">
                          { analyticsData.chartData.length > 0 ?
                            analyticsData.chartData.reduce((prev, current) => (prev.feedbackCount > current.feedbackCount) ? prev : current).name : 'N/A'
                          }
                        </p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold text-primary-blue mb-4">Session Ratings Overview</h2>
                    <div style={{ width: '100%', height: 400 }}>
                        <ResponsiveContainer>
                            <BarChart
                                data={analyticsData.chartData}
                                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis domain={[0, 5]} />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="averageRating" name="Average Rating" fill="#0033a0">
                                  {analyticsData.chartData.map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                  ))}
                                </Bar>
                                <Bar dataKey="feedbackCount" name="Feedback Count" fill="#ffb81c" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                
                <div className="bg-white p-6 rounded-lg shadow-md mt-8">
                    <h2 className="text-xl font-bold text-primary-blue mb-4">All Feedback Comments</h2>
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                        {feedbackList.length > 0 ? feedbackList.map((fb, index) => (
                            <div key={index} className="p-4 border rounded-md bg-gray-50">
                                <p className="font-semibold">{SESSIONS_DATA.find(s => s.id === fb.sessionId)?.title}</p>
                                <p className="text-warning-amber">{'★'.repeat(fb.rating)}{'☆'.repeat(5-fb.rating)}</p>
                                <p className="italic text-gray-600 mt-1">"{fb.comment}"</p>
                            </div>
                        )) : <p className="text-gray-500">No feedback comments submitted yet.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Admin;