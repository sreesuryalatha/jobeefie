import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Rocket, ArrowLeft, Clock } from "lucide-react";

const ComingSoonPage = ({ title = "Coming Soon", description = "This feature is under development" }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-50 via-white to-yellow-50">
      <Navbar />
      
      <div className="flex-grow flex items-center justify-center px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl"
        >
          {/* Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="mb-8 inline-block"
          >
            <div className="w-32 h-32 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center shadow-2xl">
              <Rocket className="w-16 h-16 text-white" />
            </div>
          </motion.div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
            {title}
          </h1>

          {/* Description */}
          <p className="text-lg md:text-xl text-gray-600 mb-8 leading-relaxed">
            {description}
          </p>

          {/* Status Badge */}
          <div className="inline-flex items-center space-x-2 bg-orange-100 text-orange-600 px-6 py-3 rounded-full mb-12">
            <Clock className="w-5 h-5" />
            <span className="font-semibold">Under Development</span>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold px-8 shadow-lg"
              >
                <ArrowLeft className="mr-2 w-5 h-5" />
                Back to Home
              </Button>
            </Link>
            <Link to="/jobs">
              <Button 
                size="lg" 
                variant="outline"
                className="border-2 border-orange-500 text-orange-600 hover:bg-orange-50 font-semibold px-8"
              >
                Explore Jobs
              </Button>
            </Link>
          </div>

          {/* Additional Info */}
          <p className="mt-12 text-sm text-gray-500">
            We're working hard to bring you this exciting new feature. Stay tuned!
          </p>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
};

export default ComingSoonPage;
