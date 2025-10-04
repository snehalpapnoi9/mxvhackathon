import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { ChatMessage } from '../../types';
import { getChatbotResponse } from '../../services/geminiService';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';

// --- Icons ---
const GeminiIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0L9.5 9.5 0 12l9.5 2.5L12 24l2.5-9.5L24 12l-9.5-2.5z"/></svg>;
const SendIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>;
const XIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;

const ChatbotWidget: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useLocalStorage<ChatMessage[]>('chat_history', [
        { id: '1', text: "Hello! I'm SalesBot. How can I help you with the conference today?", sender: 'bot', timestamp: new Date().toISOString() }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;
        const userMessage: ChatMessage = { id: Date.now().toString(), text: input, sender: 'user', timestamp: new Date().toISOString() };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const botResponseText = await getChatbotResponse(messages, input);
            const botMessage: ChatMessage = { id: (Date.now() + 1).toString(), text: botResponseText, sender: 'bot', timestamp: new Date().toISOString() };
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            toast.error("Failed to get response from bot.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <div className="fixed bottom-6 right-6 z-40">
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                    onClick={() => setIsOpen(!isOpen)}
                    className="bg-primary-blue text-white rounded-full p-4 shadow-lg"
                    aria-label={isOpen ? 'Close chat widget' : 'Open chat widget'}
                    aria-expanded={isOpen}
                    >
                    {isOpen ? <XIcon /> : <GeminiIcon />}
                </motion.button>
            </div>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.8 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        className="fixed bottom-24 right-6 w-full max-w-sm h-[60vh] bg-white rounded-lg shadow-2xl flex flex-col z-40 overflow-hidden border">

                        <header className="bg-primary-blue text-white p-4 font-bold text-lg">SalesBot Assistant</header>
                        
                        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-background">
                            {messages.map(msg => (
                                <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                                    {msg.sender === 'bot' && <div className="bg-gray-200 text-primary-blue-dark rounded-full p-2 self-start"><GeminiIcon/></div>}
                                    <div className={`max-w-xs md:max-w-md p-3 rounded-lg shadow-sm ${msg.sender === 'user' ? 'bg-primary-blue text-white rounded-br-none' : 'bg-surface text-text-primary rounded-bl-none'}`}>
                                        <p className="text-sm">{msg.text}</p>
                                    </div>
                                </div>
                            ))}
                            {isLoading && <div className="flex justify-start"><LoadingSpinner /></div>}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="p-4 border-t flex items-center space-x-2 bg-surface">
                            <input type="text" value={input} onChange={e => setInput(e.target.value)}
                                onKeyPress={e => e.key === 'Enter' && handleSend()}
                                placeholder="Ask about the agenda..."
                                className="w-full h-12 px-3.5 border rounded-lg shadow-sm focus:outline-none bg-surface text-base text-text-primary placeholder-placeholder-text transition-colors duration-200 border-border-default focus:border-primary-blue focus:shadow-focus"
                                disabled={isLoading} />
                            <Button onClick={handleSend} disabled={isLoading}><SendIcon /></Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default ChatbotWidget;