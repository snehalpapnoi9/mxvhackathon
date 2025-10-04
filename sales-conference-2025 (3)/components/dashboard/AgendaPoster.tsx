import React from 'react';
import { motion } from 'framer-motion';
import { SESSIONS_DATA } from '../../constants';
import { Session } from '../../types';

const KeyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-warning-amber" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7h2a2 2 0 012 2v10a2 2 0 01-2 2h-2m-6 0a2 2 0 002 2h2a2 2 0 002-2M9 7h2a2 2 0 002-2V5a2 2 0 00-2-2H9a2 2 0 00-2 2v2a2 2 0 002 2zm4-2V3m0 2V3m0 2v2m0-2h2m-2 2h2m-2-2h-2m2 2h-2" /></svg>;
const AIIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-warning-amber" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M12 8h.01M15 8h.01M9 8h.01M4 7h16a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V8a1 1 0 011-1z" /></svg>;
const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-warning-amber" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.124-1.28-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.124-1.28.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
const TrophyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-warning-amber" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 11l3-3m0 0l3 3m-3-3v8m0-13a9 9 0 110 18 9 9 0 010-18z" /></svg>;

const ICONS: Record<Session['icon'], React.ReactNode> = {
    Key: <KeyIcon />,
    AI: <AIIcon />,
    Users: <UsersIcon />,
    Trophy: <TrophyIcon />,
};

const Agenda: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 h-full flex flex-col">
      <h2 className="text-2xl font-bold text-primary-blue text-center mb-6 tracking-wide flex-shrink-0">Conference Agenda</h2>
      <div className="relative pl-8 flex-grow overflow-y-auto pr-4">
        <div className="absolute left-[18px] top-2 h-full w-px bg-gray-200" aria-hidden="true"></div>
        
        <div className="space-y-8">
            {SESSIONS_DATA.map((session, index) => (
              <motion.div 
                key={session.id} 
                className="relative flex items-start space-x-4"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ delay: index * 0.1, type: 'spring', stiffness: 100 }}
              >
                <div className="absolute -left-2 top-1.5 w-8 h-8 bg-primary-blue rounded-full flex items-center justify-center ring-4 ring-white z-10">
                    {ICONS[session.icon]}
                </div>
                <div className="pl-6">
                    <p className="text-sm font-semibold text-primary-blue-light">{session.time}</p>
                    <h3 className="font-semibold text-text-primary leading-tight">{session.title}</h3>
                    <p className="text-sm text-text-muted">{session.speaker}</p>
                </div>
              </motion.div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Agenda;