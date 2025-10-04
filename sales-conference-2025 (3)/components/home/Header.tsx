import React from 'react';
import { useUser } from '../../contexts/UserContext';

const LogoutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>;

const Header: React.FC = () => {
    const { user, logout } = useUser();
    if (!user) return null;
    return (
        <header className="bg-surface shadow-md sticky top-0 z-30">
            <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                    <h1 className="text-xl font-bold text-primary-blue">Sales Conference 2025</h1>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="hidden sm:flex items-center space-x-2 bg-background px-3 py-1.5 rounded-full text-sm">
                        <span className="font-semibold text-primary-blue">{user.fullName}</span>
                        <span className="text-text-muted">({user.branch})</span>
                    </div>
                    <button onClick={logout} className="text-text-muted hover:text-primary-blue transition-colors" aria-label="Logout">
                        <LogoutIcon />
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;