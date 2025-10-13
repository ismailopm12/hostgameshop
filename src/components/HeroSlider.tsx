import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  bgGradient: string;
}

const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides: Slide[] = [
    {
      id: 1,
      title: "কিভাবে গেমারস বাজার ডায়মন্ড কিনবেন?",
      subtitle: "সহজ পদ্ধতিতে আপনার পছন্দের গেমের ডায়মন্ড কিনুন",
      image: "/api/placeholder/1200/600",
      bgGradient: "from-blue-900 via-purple-900 to-indigo-900"
    },
    {
      id: 2,
      title: "Free Fire Diamond Topup",
      subtitle: "Fast & Secure Diamond Delivery",
      image: "/api/placeholder/1200/600",
      bgGradient: "from-orange-900 via-red-900 to-pink-900"
    },
    {
      id: 3,
      title: "Special Offers Available",
      subtitle: "Get the best deals on gaming vouchers",
      image: "/api/placeholder/1200/600",
      bgGradient: "from-green-900 via-emerald-900 to-teal-900"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <div className="relative h-[400px] md:h-[500px] overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800 rounded-b-3xl shadow-2xl">
      {/* Slides */}
      <div className="relative h-full">
        <AnimatePresence mode="wait">
          {slides.map((slide, index) => (
            index === currentSlide && (
              <motion.div
                key={slide.id}
                className="absolute inset-0"
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
              >
                <div className={`h-full bg-gradient-to-br ${slide.bgGradient} flex items-center justify-center relative overflow-hidden`}>
                  {/* Animated Background Elements */}
                  <motion.div 
                    className="absolute inset-0 opacity-10"
                    animate={{
                      backgroundPosition: ["0% 0%", "100% 100%"],
                    }}
                    transition={{
                      duration: 20,
                      repeat: Infinity,
                      repeatType: "reverse",
                    }}
                  >
                    <div className="absolute top-10 left-10 w-32 h-32 border-2 border-white/20 rounded-full"></div>
                    <div className="absolute bottom-20 right-20 w-24 h-24 border-2 border-white/20 rounded-full"></div>
                    <div className="absolute top-1/2 left-1/4 w-16 h-16 border-2 border-white/20 rounded-full"></div>
                  </motion.div>
                  
                  <div className="container mx-auto px-4 text-center text-white relative z-10">
                    <motion.h1 
                      className="text-2xl md:text-4xl lg:text-5xl font-bold mb-3 md:mb-4"
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2, duration: 0.5 }}
                    >
                      {slide.title}
                    </motion.h1>
                    <motion.p 
                      className="text-base md:text-xl mb-6 md:mb-8 opacity-90 max-w-2xl mx-auto px-4"
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.4, duration: 0.5 }}
                    >
                      {slide.subtitle}
                    </motion.p>
                    <motion.div
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.6, duration: 0.5 }}
                    >
                      <motion.button
                        className="bg-white text-black hover:bg-white/90 shadow-xl text-base md:text-lg px-6 md:px-8 py-3 md:py-4 rounded-md font-medium"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => console.log('Join Now clicked')}
                      >
                        শুরু করুন (Join Now)
                      </motion.button>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            )
          ))}
        </AnimatePresence>
      </div>

      {/* Navigation Arrows */}
      <motion.button
        className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 rounded-full p-2"
        onClick={prevSlide}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <ChevronLeft className="h-6 w-6" />
      </motion.button>
      
      <motion.button
        className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 rounded-full p-2"
        onClick={nextSlide}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <ChevronRight className="h-6 w-6" />
      </motion.button>

      {/* Dots Indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2">
        {slides.map((_, index) => (
          <motion.button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all ${
              index === currentSlide ? "bg-white" : "bg-white/50"
            }`}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.8 }}
            animate={{
              scale: index === currentSlide ? 1.2 : 1,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;