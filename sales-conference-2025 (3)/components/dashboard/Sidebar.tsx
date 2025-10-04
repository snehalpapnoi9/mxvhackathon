import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../../contexts/UserContext';

// Icons
const HomeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>;
const SessionsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const FaqIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const PosterIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const LogoutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;
const MenuIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>;

const navItems = [
  { name: 'Home', icon: <HomeIcon /> },
  { name: 'My Sessions', icon: <SessionsIcon /> },
  { name: 'FAQ', icon: <FaqIcon /> },
  { name: 'Poster Generator', icon: <PosterIcon /> },
];

const NavItem: React.FC<{ item: any; isActive: boolean; onClick: () => void; isCollapsed: boolean; }> = ({ item, isActive, onClick, isCollapsed }) => {
  return (
    <li className="relative">
      <button onClick={onClick} className={`w-full flex items-center h-12 px-5 rounded-lg transition-colors duration-200 ${isActive ? 'text-white bg-primary-blue-hover' : 'text-blue-200 hover:bg-blue-800/60 hover:text-white'}`} aria-label={item.name} >
        {item.icon}
        <AnimatePresence>
          {!isCollapsed && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, delay: 0.1 }} className="ml-4 font-semibold whitespace-nowrap">
              {item.name}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      {isActive && ( <motion.div layoutId="active-indicator" className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full" style={{ backgroundColor: '#D4AF37' }} /> )}
    </li>
  );
};

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  activeView: string;
  setActiveView: (view: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, setIsCollapsed, activeView, setActiveView }) => {
    const { user, logout } = useUser();

    return (
        <aside className="bg-primary-blue text-white flex flex-col z-50 shadow-lg transition-all duration-300 ease-in-out">
            <div className={`flex items-center h-20 px-4 border-b border-blue-800/50 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
                <AnimatePresence>
                  {!isCollapsed && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xl font-bold whitespace-nowrap">Sales Conf 2025</motion.span>}
                </AnimatePresence>
                <button onClick={() => setIsCollapsed(!isCollapsed)} className="p-2 rounded-full hover:bg-blue-800/60" aria-label="Toggle sidebar">
                    <MenuIcon />
                </button>
            </div>

            <nav className="flex-1 mt-6">
                <ul className="space-y-2 px-2">
                    {navItems.map(item => ( <NavItem key={item.name} item={item} isActive={activeView === item.name} onClick={() => setActiveView(item.name)} isCollapsed={isCollapsed} /> ))}
                </ul>
            </nav>

            <div className="mt-auto p-2 border-t border-blue-800/50">
                <div className="flex items-center p-2 rounded-lg">
                    <img src={`https://api.dicebear.com/8.x/initials/svg?seed=${user?.fullName}`} alt="avatar" className="w-10 h-10 rounded-full flex-shrink-0" />
                    <AnimatePresence>
                        {!isCollapsed && (
                            <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }} transition={{ duration: 0.2 }} className="ml-3 overflow-hidden flex-1">
                                <p className="font-semibold text-sm whitespace-nowrap">{user?.fullName}</p>
                                <p className="text-xs text-blue-300 whitespace-nowrap">{user?.branch}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                    <AnimatePresence>
                        {!isCollapsed && (
                            <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={logout} className="ml-2 p-2 rounded-full hover:bg-blue-800/60" aria-label="Logout">
                                <LogoutIcon />
                            </motion.button>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;