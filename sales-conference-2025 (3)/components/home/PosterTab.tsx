import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../../contexts/UserContext';
import { generatePoster } from '../../services/geminiService';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import Card from '../ui/Card';
import LoadingSpinner from '../ui/LoadingSpinner';

// Icons
const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
const CameraIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>;
const RefreshIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 110 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" /></svg>;


const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const PosterGenerator = () => {
    const { user } = useUser();
    const [userImage, setUserImage] = useState<string | null>(null);
    const [generatedPoster, setGeneratedPoster] = useState<string | null>(null);
    const [isLoadingPoster, setIsLoadingPoster] = useState(false);
    const [isCameraOpen, setIsCameraOpen] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    
    useEffect(() => {
        const startCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 1080, height: 1920 } });
                streamRef.current = stream;
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Error accessing webcam:", err);
                toast.error("Could not access webcam. Please check permissions.");
                setIsCameraOpen(false);
            }
        };

        if (isCameraOpen) {
            startCamera();
        } else {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
                streamRef.current = null;
            }
        }

        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    }, [isCameraOpen]);
    
    const handleReset = () => {
        setUserImage(null);
        setGeneratedPoster(null);
        setIsLoadingPoster(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };


    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (file.size > MAX_FILE_SIZE_BYTES) {
                toast.error(`File is too large. Max size is ${MAX_FILE_SIZE_MB}MB.`);
                return;
            }
            if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
                toast.error('Invalid file type. Please use PNG, JPG, or WEBP.');
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setUserImage(reader.result as string);
                setGeneratedPoster(null);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCapturePhoto = () => {
        if (videoRef.current) {
            const canvas = document.createElement('canvas');
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.translate(canvas.width, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg');
                setUserImage(dataUrl);
                setGeneratedPoster(null);
                setIsCameraOpen(false);
            }
        }
    };

    const handleGeneratePoster = async () => {
        if (!userImage || !user) return;
        setIsLoadingPoster(true);
        setGeneratedPoster(null);
        try {
            const poster = await generatePoster(user, userImage);
            setGeneratedPoster(poster);
            toast.success('Your epic poster is ready!');
        } catch (error) {
            console.error(error);
            toast.error(error instanceof Error ? error.message : 'Failed to generate poster.');
        } finally {
            setIsLoadingPoster(false);
        }
    };
    
    const handleDownload = (url: string, filename: string) => {
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    return (
        <Card className="[background-image:radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
            <div className="w-full max-w-4xl mx-auto flex flex-col items-center py-6 px-4">
                
                <AnimatePresence>
                    {!generatedPoster && (
                        <motion.div 
                            key="upload-section"
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}
                            transition={{ duration: 0.5 }}
                            className="flex flex-col items-center w-full text-center"
                        >
                            <h2 className="text-4xl font-bold mb-2 text-primary-blue">Strike a Pose! Your Bollywood Star Moment Awaits</h2>
                            <p className="text-lg text-gray-600 mb-8 max-w-2xl">Upload or snap your photo, and watch Gemini transform you into a vintage movie poster icon with flair and style!</p>
                            
                            <div className="flex flex-col sm:flex-row items-center gap-6">
                                <Button onClick={() => fileInputRef.current?.click()} className="py-3 px-6 rounded-lg text-base">
                                    <UploadIcon /> Upload Photo
                                </Button>
                                <Button onClick={() => setIsCameraOpen(true)} variant="secondary" className="py-3 px-6 rounded-lg text-base">
                                    <CameraIcon /> Use Webcam
                                </Button>
                            </div>
                            <p className="mt-4 text-xs font-medium text-text-muted">Accepts PNG, JPG, or WEBP. Max file size 5MB.</p>
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" className="hidden" />
                        </motion.div>
                    )}
                </AnimatePresence>
                

                {/* Image Preview Section */}
                 <div className="mt-8 w-full flex flex-col items-center">
                    <AnimatePresence mode="wait">
                        {userImage && !generatedPoster ? (
                            <motion.div
                                key="image-preview"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="flex flex-col items-center"
                            >
                                <div className="w-full max-w-xs bg-white p-2 rounded-xl shadow-lg">
                                    <div className="aspect-[9/16] rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                                        <img src={userImage} alt="Your upload" className="w-full h-full object-contain" />
                                    </div>
                                </div>
                                <button
                                    onClick={handleReset}
                                    className="mt-4 text-sm text-primary-blue hover:underline focus:outline-none"
                                >
                                    Change Photo
                                </button>
                            </motion.div>
                        ) : (
                             !userImage &&
                             <motion.div
                                key="image-placeholder"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="w-full max-w-xs"
                            >
                                <div className="aspect-[9/16] border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center p-4">
                                    <p className="text-text-muted text-center">No photo uploaded yet.</p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>


                {/* Generate Button */}
                <AnimatePresence>
                    {userImage && !generatedPoster && (
                        <motion.div
                            key="generate-button-section"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="mt-8 w-full flex justify-center"
                        >
                            <Button 
                                onClick={handleGeneratePoster} 
                                disabled={isLoadingPoster}
                                className="w-full max-w-xs text-md font-semibold h-12 rounded-xl"
                            >
                                {isLoadingPoster ? <LoadingSpinner /> : 'Generate Poster'}
                            </Button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Generated Poster Section */}
                <div className="mt-8 w-full flex justify-center">
                    <AnimatePresence>
                        {(isLoadingPoster || generatedPoster) && (
                            <motion.div
                                key="poster-result"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.5 }}
                                className="p-2 bg-white shadow-lg rounded-xl w-full max-w-xl"
                            >
                                <div className="relative bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                                    {isLoadingPoster && (
                                        <div className="w-full aspect-[9/16] rounded-lg bg-gray-200 animate-shimmer" style={{ background: 'linear-gradient(to right, #f0f0f0 8%, #e0e0e0 18%, #f0f0f0 33%)', backgroundSize: '1000px 100%' }} />
                                    )}
                                    {generatedPoster && !isLoadingPoster && (
                                        <>
                                            <img 
                                                src={generatedPoster} 
                                                alt="Generated Bollywood poster" 
                                                className="w-full h-auto object-contain"
                                            />
                                            <div className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-poster-shimmer"></div>
                                        </>
                                    )}
                                </div>
                                
                                {generatedPoster && !isLoadingPoster && (
                                     <div className="mt-4 flex flex-col sm:flex-row gap-4">
                                        <Button 
                                            onClick={() => handleDownload(generatedPoster, `${user?.fullName}-poster.png`)} 
                                            className="w-full" 
                                            variant="ghost"
                                        >
                                            <DownloadIcon /> Download Poster
                                        </Button>
                                        <Button
                                            onClick={handleReset}
                                            className="w-full"
                                            variant="secondary"
                                        >
                                            <RefreshIcon /> Start Over
                                        </Button>
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <AnimatePresence>
                {isCameraOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
                        onClick={() => setIsCameraOpen(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h3 className="text-xl font-bold text-center mb-4 text-primary-blue">Webcam Capture</h3>
                            <video ref={videoRef} autoPlay playsInline muted className="w-full rounded-lg bg-gray-200" style={{ transform: 'scaleX(-1)' }} />
                            <p className="text-sm text-center text-text-muted mt-2">Smile! Your image will be mirrored.</p>
                            <div className="mt-6 flex justify-center gap-4">
                                <Button onClick={handleCapturePhoto}>
                                    <CameraIcon /> Capture Photo
                                </Button>
                                <Button onClick={() => setIsCameraOpen(false)} variant="ghost">
                                    Cancel
                                </Button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </Card>
    );
};

const PosterTab = PosterGenerator;
export default PosterTab;