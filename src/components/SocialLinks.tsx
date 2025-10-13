import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const SocialLinks = () => {
  return (
    <motion.div 
      className="py-8 bg-gradient-to-r from-primary/10 to-secondary/10"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
    >
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            viewport={{ once: true }}
          >
            <Button
              variant="outline"
              className="flex items-center space-x-3 bg-blue-500 text-white border-blue-500 hover:bg-blue-600 hover:border-blue-600 shadow-lg"
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <span className="text-blue-500 font-bold text-lg">T</span>
              </div>
              <div className="text-left">
                <div className="text-sm font-medium">Join us on</div>
                <div className="text-xl font-bold">Telegram</div>
              </div>
            </Button>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            viewport={{ once: true }}
          >
            <Button
              variant="outline"
              className="flex items-center space-x-3 bg-green-500 text-white border-green-500 hover:bg-green-600 hover:border-green-600 shadow-lg"
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <span className="text-green-500 font-bold text-lg">W</span>
              </div>
              <div className="text-left">
                <div className="text-sm font-medium">Join us on</div>
                <div className="text-xl font-bold">WhatsApp</div>
              </div>
            </Button>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default SocialLinks;