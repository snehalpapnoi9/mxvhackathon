import React, { useState } from 'react';
import Header from '../components/home/Header';
import HeroCarousel from '../components/home/HeroCarousel';
import AgendaPoster from '../components/home/AgendaPoster';
import Tabs from '../components/home/Tabs';
import MySessions from '../components/home/MySessions';
import FaqTab from '../components/home/FaqTab';
import PosterTab from '../components/home/PosterTab';
import ChatbotWidget from '../components/home/ChatbotWidget';
import { AnimatePresence, motion } from 'framer-motion';

const Home: React.FC = () => {
    const [activeTab, setActiveTab] = useState('My Sessions');

    const renderTabContent = () => {
        switch (activeTab) {
            case 'My Sessions':
                return <MySessions />;
            case 'FAQ':
                return <FaqTab />;
            case 'Poster Generator':
                return <PosterTab />;
            default:
                return <MySessions />;
        }
    };

    return (
        <>
            <Header />
            <main className="bg-background min-h-screen">
                <div className="container mx-auto p-4 md:p-8">
                    {/* Hero Section */}
                    <motion.section 
                        className="mb-12"
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                            <div className="lg:col-span-1 h-full">
                                <AgendaPoster />
                            </div>
                            <div className="lg:col-span-2">
                                <HeroCarousel />
                            </div>
                        </div>
                    </motion.section>

                    {/* Tabs Navigation */}
                    <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />

                    {/* Tab Content */}
                    <section className="mt-8">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ y: 10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: -10, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                {renderTabContent()}
                            </motion.div>
                        </AnimatePresence>
                    </section>
                </div>
                <ChatbotWidget />
            </main>
        </>
    );
};

export default Home;