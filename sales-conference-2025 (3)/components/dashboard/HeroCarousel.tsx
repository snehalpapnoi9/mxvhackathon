import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const images = [
  {
    src: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?q=80&w=1200&h=400&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG9otby1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    alt: "A professional 1200x400 banner for a keynote speaker. On the right, a confident business person smiles against a blurred office background. On the left, against a navy blue overlay, is the text 'Keynote: Winning the Market in 2025' in white and 'Speaker: Dr. Aisha Verma, VP Sales' in gold."
  },
  {
    src: 'https://images.unsplash.com/photo-1612550761236-c24721eb2338?q=80&w=1200&h=400&auto=format&fit=crop',
    alt: "A polished, corporate-style banner thanking the event sponsors. It features a dark blue background with the text 'Thank You To Our Sponsors' and has placeholders for company logos like Tata Consultancy Services, Infosys, and others."
  },
  {
    src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200&h=400&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    alt: "A futuristic 1200x400 banner with a dark background featuring glowing blue and purple lines representing a neural network or circuit board. The image communicates a high-tech theme for a session on 'AI-Powered Sales Excellence'."
  },
  {
    src: 'https://images.unsplash.com/photo-1677756119517-756a188d2d94?q=80&w=1200&h=400&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    alt: "An elegant 1200x400 theme graphic for 'AI-Powered Sales Excellence'. It features abstract data visualizations and glowing network lines on a dark blue background, conveying a sense of driving growth with data in a sophisticated, futuristic manner."
  }
];

const variants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

const HeroCarousel: React.FC = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const goToSlide = (slideIndex: number) => {
    setIndex(slideIndex);
  };

  return (
    <div className="relative w-full aspect-[3/1] rounded-lg shadow-xl overflow-hidden bg-gray-200">
      <AnimatePresence initial={false}>
        <motion.img
          key={index}
          src={images[index].src}
          alt={images[index].alt}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ opacity: { duration: 0.8 } }}
          className="absolute h-full w-full object-cover"
        />
      </AnimatePresence>
       <div className="absolute inset-0 bg-black/20"></div>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={() => goToSlide(i)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              i === index ? 'bg-white scale-110' : 'bg-white/50 hover:bg-white/75'
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroCarousel;