import React from 'react';
import { motion } from 'framer-motion';

const TABS = ['My Sessions', 'FAQ', 'Poster Generator'];

interface TabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Tabs: React.FC<TabsProps> = ({ activeTab, setActiveTab }) => {
  return (
    <div className="border-b border-border-default flex space-x-4 sm:space-x-8">
      {TABS.map((tab) => (
        <button
          key={tab}
          onClick={() => setActiveTab(tab)}
          className={`relative py-3 px-1 text-base sm:text-lg font-semibold transition-colors focus:outline-none ${
            activeTab === tab ? 'text-primary-blue' : 'text-text-muted hover:text-text-primary'
          }`}
          aria-pressed={activeTab === tab}
        >
          {activeTab === tab && (
            <motion.div
              layoutId="underline"
              className="absolute bottom-0 left-0 right-0 h-1 bg-primary-blue rounded-full"
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            />
          )}
          {tab}
        </button>
      ))}
    </div>
  );
};

export default Tabs;