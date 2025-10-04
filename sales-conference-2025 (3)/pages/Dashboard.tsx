import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import DashboardHome from '../components/dashboard/DashboardHome';
import MySessions from '../components/dashboard/views/MySessions';
import FaqTab from '../components/dashboard/views/FaqTab';
import PosterTab from '../components/dashboard/views/PosterTab';
import ChatbotWidget from '../components/home/ChatbotWidget';

const Dashboard: React.FC = () => {
    const [activeView, setActiveView] = useState('Home');

    const renderView = () => {
        switch (activeView) {
            case 'Home':
                return <DashboardHome />;
            case 'My Sessions':
                return <MySessions />;
            case 'FAQ':
                return <FaqTab />;
            case 'Poster Generator':
                return <PosterTab />;
            default:
                return <DashboardHome />;
        }
    };

    return (
        <DashboardLayout activeView={activeView} setActiveView={setActiveView}>
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeView}
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -10, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="h-full"
                >
                    {renderView()}
                </motion.div>
            </AnimatePresence>
            <ChatbotWidget />
        </DashboardLayout>
    );
};

export default Dashboard;