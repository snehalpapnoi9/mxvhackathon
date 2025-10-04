import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useLocalStorage } from '../../../hooks/useLocalStorage';
import { ChatMessage } from '../../../types';
import { getChatbotResponse } from '../../../services/geminiService';
import toast from 'react-hot-toast';
import Button from '../../ui/Button';
import LoadingSpinner from '../../ui/LoadingSpinner';
import Card from '../../ui/Card';

const GeminiIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0L9.5 9.5 0 12l9.5 2.5L12 24l2.5-9.5L24 12l-9.5-2.5z"/></svg>;
const UserIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;
const SendIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>;

const FaqTab: React.FC = () => {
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
        <Card className="max-w-4xl mx-auto">
             <h2 className="text-3xl font-bold mb-1 text-primary-blue">FAQ Assistant</h2>
             <p className="text-text-muted mb-6">Have a question? Ask our AI-powered SalesBot!</p>

            <div className="h-[65vh] bg-white rounded-lg flex flex-col z-40 overflow-hidden border">
                <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-background">
                    {messages.map((msg, index) => (
                         <motion.div 
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : ''}`}
                        >
                            {msg.sender === 'bot' && <div className="bg-gray-200 text-primary-blue-dark rounded-full p-2 self-start"><GeminiIcon/></div>}
                            <div className={`max-w-xs md:max-w-lg p-3 rounded-2xl shadow-sm ${msg.sender === 'user' ? 'bg-primary-blue text-white rounded-br-none' : 'bg-surface text-text-primary rounded-bl-none'}`}>
                                <p className="text-sm" style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</p>
                            </div>
                            {msg.sender === 'user' && <div className="bg-primary-blue/20 rounded-full p-2 self-start"><UserIcon/></div>}
                        </motion.div>
                    ))}
                    {isLoading && <div className="flex justify-start"><LoadingSpinner /></div>}
                    <div ref={messagesEndRef} />
                </div>

                <div className="p-4 border-t flex items-center space-x-2 bg-surface">
                    <input type="text" value={input} onChange={e => setInput(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && handleSend()}
                        placeholder="Ask about the agenda, speakers, or venue..."
                        className="w-full h-12 px-3.5 border rounded-lg shadow-sm focus:outline-none bg-surface text-base text-text-primary placeholder-placeholder-text transition-colors duration-200 border-border-default focus:border-primary-blue focus:shadow-focus"
                        disabled={isLoading} />
                    <Button onClick={handleSend} disabled={isLoading}><SendIcon /></Button>
                </div>
            </div>
        </Card>
    );
};

export default FaqTab;