import React, { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { SESSIONS_DATA } from '../../constants';
import { useUser } from '../../contexts/UserContext';
import Button from '../ui/Button';
import { sendFeedbackData } from '../../services/webhookService';
import LoadingSpinner from '../ui/LoadingSpinner';

const StarIcon = ({ filled, onHover, onClick }: { filled: boolean; onHover: () => void; onClick: () => void }) => (
    <svg 
        onMouseEnter={onHover}
        onClick={onClick}
        xmlns="http://www.w3.org/2000/svg" 
        width="32" 
        height="32" 
        viewBox="0 0 24 24" 
        fill={filled ? "#F59E0B" : "none"} 
        stroke="#F59E0B" 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className="cursor-pointer transition-transform transform hover:scale-110"
    >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>
);

const FeedbackForm: React.FC = () => {
    const { user } = useUser();
    const [sessionId, setSessionId] = useState<string>('');
    const [rating, setRating] = useState<number>(0);
    const [hoverRating, setHoverRating] = useState<number>(0);
    const [comment, setComment] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!sessionId) {
            toast.error('Please select a session to give feedback on.');
            return;
        }
        if (rating === 0) {
            toast.error('Please provide a star rating.');
            return;
        }
        
        setIsLoading(true);

        const feedbackData = {
            user: {
                fullName: user?.fullName,
                email: user?.email,
                branch: user?.branch,
            },
            feedback: {
                sessionId,
                sessionTitle: SESSIONS_DATA.find(s => s.id === sessionId)?.title,
                rating,
                comment,
                timestamp: new Date().toISOString(),
            }
        };

        await sendFeedbackData(feedbackData);
        
        // Reset form after submission attempt. User will see success/error toast from the service.
        setSessionId('');
        setRating(0);
        setComment('');
        
        setIsLoading(false);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 h-full flex flex-col">
            <h2 className="text-2xl font-bold text-primary-blue mb-4">Submit Session Feedback</h2>
            <form onSubmit={handleSubmit} className="flex flex-col flex-grow space-y-4">
                <div>
                    <label htmlFor="session-select" className="block text-sm font-medium text-text-secondary mb-1">Select Session</label>
                    <select
                        id="session-select"
                        value={sessionId}
                        onChange={(e) => setSessionId(e.target.value)}
                        className="w-full h-11 border rounded-lg shadow-sm focus:outline-none bg-gray-100 text-base text-text-primary appearance-none transition-colors duration-200 pl-3.5 pr-10 border-gray-300 focus:border-primary-blue-light focus:shadow-focus"
                        required
                    >
                        <option value="" disabled>-- Choose a session --</option>
                        {SESSIONS_DATA.map(session => (
                            <option key={session.id} value={session.id}>{session.title}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">Your Rating</label>
                    <div className="flex space-x-2" onMouseLeave={() => setHoverRating(0)}>
                        {[1, 2, 3, 4, 5].map(star => (
                            <span key={star}>
                                <StarIcon 
                                    filled={star <= (hoverRating || rating)}
                                    onHover={() => setHoverRating(star)}
                                    onClick={() => setRating(star)}
                                />
                            </span>
                        ))}
                    </div>
                </div>

                <div className="flex-grow flex flex-col">
                    <label htmlFor="comment" className="block text-sm font-medium text-text-secondary mb-1">Comments (Optional)</label>
                    <textarea
                        id="comment"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="What did you like or think could be improved?"
                        className="w-full flex-grow border rounded-lg shadow-sm p-3 bg-gray-100 text-base text-text-primary placeholder-placeholder-text transition-colors duration-200 border-gray-300 focus:border-primary-blue-light focus:shadow-focus resize-none"
                    />
                </div>
                
                <div className="pt-2">
                    <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? <LoadingSpinner /> : 'Submit Feedback'}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default FeedbackForm;