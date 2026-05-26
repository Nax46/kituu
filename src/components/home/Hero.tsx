import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const Hero = () => (
  <section className="relative min-h-[88vh] sm:min-h-[92vh] flex items-center overflow-hidden">
    {/* Background */}
    <div className="absolute inset-0 z-0">
      <img
        src="/hero-bg.jfif"
        alt=""
        className="w-full h-full object-cover scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#1a0505]/90 via-[#4a0d0d]/75 to-[#8b1a1a]/40" />
      <motion.div
        className="absolute inset-0 opacity-30"
        animate={{ backgroundPosition: ["0% 0%", "100% 100%"] }}
        transition={{ duration: 20, repeat: Infinity, repeatType: "reverse" }}
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 50%, rgba(139,26,26,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(253,249,246,0.15) 0%, transparent 40%)",
          backgroundSize: "200% 200%",
        }}
      />
    </div>

    <div className="relative z-10 page-container px-4 sm:px-6 lg:px-8 w-full py-20 flex justify-center text-center">
      <div className="max-w-3xl flex flex-col items-center justify-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="type-eyebrow text-[#fdf9f6]/75 mb-4 tracking-[0.35em] text-center"
        >
          Premium Handcrafted Wooden Art
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="type-hero text-white mb-6 text-center"
        >
          Crafted With Wood,
          <br />
          <span className="italic text-[#fdf9f6]">Designed With Emotion</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="type-body text-white/90 text-base sm:text-lg max-w-xl mb-10 text-center"
        >
          Transform your space with premium handcrafted wooden art and decor.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link
            to="/home/featured-products"
            className="type-btn inline-flex items-center justify-center px-8 py-3.5 bg-primary text-primary-foreground uppercase rounded-xl hover:bg-primary/90 shadow-lg hover:-translate-y-0.5 transition-all duration-200"
          >
            Shop Now
          </Link>
          <Link
            to="/collections"
            className="type-btn inline-flex items-center justify-center px-8 py-3.5 bg-white/12 text-white uppercase rounded-xl border border-white/45 hover:bg-white/20 hover:-translate-y-0.5 transition-all duration-200"
          >
            Explore Collections
          </Link>
        </motion.div>
      </div>
    </div>

    <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent z-10 pointer-events-none" />
  </section>
);

export default Hero;
