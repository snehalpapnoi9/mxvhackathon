import React from 'react';
import Agenda from './AgendaPoster';
import NextSession from './NextSession';
import FeedbackForm from './FeedbackForm';

const DashboardHome: React.FC = () => {
    return (
        <div className="h-full w-full grid grid-cols-2 gap-6 p-6">
            {/* Left Column */}
            <div className="h-full min-h-0">
                <Agenda />
            </div>
            {/* Right Column */}
            <div className="h-full flex flex-col gap-6 min-h-0">
                <div className="flex-[1_1_0%] min-h-0">
                    <NextSession />
                </div>
                <div className="flex-[2_1_0%] min-h-0">
                    <FeedbackForm />
                </div>
            </div>
        </div>
    );
};

export default DashboardHome;