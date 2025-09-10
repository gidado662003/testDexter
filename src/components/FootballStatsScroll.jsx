import { useRef, useMemo, useState, useEffect } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";

// Helper function to create scroll-to functionality
const scrollToSection = (sectionIndex) => {
  const sections = document.querySelectorAll("section");
  if (sections[sectionIndex]) {
    sections[sectionIndex].scrollIntoView({ behavior: "smooth" });
  }
};

// Cloud component for background atmosphere
const Cloud = ({ style, speed }) => {
  return (
    <motion.div
      className="absolute opacity-20"
      style={style}
      animate={{
        x: [style.left, `calc(${style.left} + ${speed}px)`],
      }}
      transition={{
        duration: 30,
        repeat: Infinity,
        repeatType: "reverse",
      }}
    >
      <svg width="120" height="60" viewBox="0 0 120 60" fill="none">
        <path
          d="M0,40 C20,20 40,10 60,20 C80,30 90,40 100,40 C110,40 120,30 120,20 L120,60 L0,60 Z"
          fill="white"
        />
      </svg>
    </motion.div>
  );
};

// Floating player silhouette for background
const FloatingPlayer = ({ style, delay }) => {
  return (
    <motion.div
      className="absolute opacity-5"
      style={style}
      animate={{
        y: [0, -20, 0],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        delay: delay,
        ease: "easeInOut",
      }}
    >
      <svg width="80" height="120" viewBox="0 0 80 120" fill="none">
        <path
          d="M40,10 C45,10 50,12 50,18 C50,24 45,26 40,26 C35,26 30,24 30,18 C30,12 35,10 40,10 Z M25,40 L25,80 C25,85 30,90 35,90 L45,90 C50,90 55,85 55,80 L55,40 Z"
          fill="white"
        />
        <path d="M20,100 L60,100 L55,110 L25,110 Z" fill="white" />
      </svg>
    </motion.div>
  );
};

// Header with navigation
const Header = ({ activeSection, sectionNames, setActiveSection }) => {
  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-50 p-4 backdrop-blur-md bg-gradient-to-b from-black/80 to-transparent"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <motion.div
          className="text-xl font-bold text-[#c8102e] flex items-center gap-2"
          whileHover={{ scale: 1.05 }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2L2 7L12 12L22 7L12 2Z"
              stroke="#c8102e"
              strokeWidth="2"
            />
            <path d="M2 17L12 22L22 17" stroke="#c8102e" strokeWidth="2" />
            <path d="M2 12L12 17L22 12" stroke="#c8102e" strokeWidth="2" />
          </svg>
          LIVERPOOL FC
        </motion.div>

        <nav className="hidden md:flex gap-4">
          {sectionNames.map((name, i) => (
            <motion.button
              key={i}
              onClick={() => scrollToSection(i)}
              className={`text-xs uppercase tracking-wider px-3 py-1 rounded-full ${
                activeSection === i
                  ? "bg-[#c8102e] text-white"
                  : "bg-white/10 text-white/70 hover:bg-white/20"
              }`}
              whileHover={{ y: -2, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {name}
            </motion.button>
          ))}
        </nav>
      </div>
    </motion.header>
  );
};

// Rating Display Component
const RatingDisplay = ({ value, label, delay = 0 }) => {
  return (
    <motion.div
      className="flex items-center gap-2 bg-white/5 rounded-full px-3 py-1 backdrop-blur-sm border border-white/10"
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      viewport={{ once: true }}
    >
      <div className="text-[#c8102e] font-bold text-sm">{value}</div>
      <div className="text-xs opacity-70">{label}</div>
    </motion.div>
  );
};

// Stats Popup Component
const StatsPopup = ({ stats, isVisible, position }) => {
  if (!isVisible) return null;

  return (
    <motion.div
      className="absolute bg-gradient-to-br from-[#c8102e] to-[#8a0f2a] text-white p-3 rounded-lg shadow-xl z-20 max-w-xs"
      style={{
        left: position.x + 20,
        top: position.y - 10,
      }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
    >
      <h3 className="font-bold text-sm mb-2">Achievement Stats</h3>
      <ul className="text-xs">
        {stats.map((stat, index) => (
          <li
            key={index}
            className="flex justify-between py-1 border-b border-white/20 last:border-b-0"
          >
            <span>{stat.label}:</span>
            <span className="font-bold">{stat.value}</span>
          </li>
        ))}
      </ul>
      <div className="absolute w-3 h-3 bg-[#c8102e] rotate-45 -left-1.5 top-3"></div>
    </motion.div>
  );
};

// Single Image Display Component with Enhanced Animations
const SingleImageDisplay = ({
  image,
  title,
  description,
  stats,
  ratings,
  animationType,
  progressRange,
  scrollYProgress,
  index,
}) => {
  const opacity = useTransform(scrollYProgress, progressRange, [0, 1]);
  const y = useTransform(scrollYProgress, progressRange, [30, 0]);
  const scale = useTransform(scrollYProgress, progressRange, [0.9, 1]);
  const [showStats, setShowStats] = useState(false);
  const [statsPosition, setStatsPosition] = useState({ x: 0, y: 0 });

  const springY = useSpring(y, { stiffness: 150, damping: 25 });
  const springScale = useSpring(scale, { stiffness: 120, damping: 20 });

  // Different animation variants based on type
  const imageVariants = {
    rotate: {
      initial: { rotate: index % 2 === 0 ? -3 : 3, scale: 0.95 },
      inView: { rotate: 0, scale: 1 },
      hover: { rotate: index % 2 === 0 ? 2 : -2, scale: 1.02 },
    },
    slide: {
      initial: { x: index % 2 === 0 ? -100 : 100, opacity: 0 },
      inView: { x: 0, opacity: 1 },
      hover: { x: index % 2 === 0 ? -10 : 10, scale: 1.05 },
    },
    scale: {
      initial: { scale: 0.8, opacity: 0 },
      inView: { scale: 1, opacity: 1 },
      hover: { scale: 1.1 },
    },
    flip: {
      initial: { rotateY: 90, opacity: 0 },
      inView: { rotateY: 0, opacity: 1 },
      hover: { rotateY: 5 },
    },
    glow: {
      initial: { opacity: 0, boxShadow: "0 0 0 rgba(200, 16, 46, 0)" },
      inView: { opacity: 1, boxShadow: "0 0 0 rgba(200, 16, 46, 0)" },
      hover: { boxShadow: "0 0 20px rgba(200, 16, 46, 0.4)" },
    },
  };

  const infoVariants = {
    fade: {
      initial: { opacity: 0, y: 20 },
      inView: { opacity: 1, y: 0 },
    },
    slide: {
      initial: { x: index % 2 === 0 ? 50 : -50, opacity: 0 },
      inView: { x: 0, opacity: 1 },
    },
  };

  const handleInfoClick = (e) => {
    const rect = e.target.getBoundingClientRect();
    setStatsPosition({ x: rect.left, y: rect.top });
    setShowStats(!showStats);
  };

  const isEven = index % 2 === 0;

  return (
    <section className="h-screen flex items-center justify-center relative px-4">
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        style={{ opacity, y: springY, scale: springScale }}
      >
        <div
          className={`flex flex-col-reverse lg:flex-row items-center justify-center gap-10 w-full max-w-6xl ${
            isEven ? "lg:flex-row" : "lg:flex-row-reverse"
          }`}
        >
          {/* Image Side */}
          <motion.div
            className="relative w-full max-w-sm h-72 rounded-2xl overflow-hidden shadow-2xl flex-shrink-0"
            variants={imageVariants[animationType]}
            initial="initial"
            whileInView="inView"
            whileHover="hover"
            viewport={{ once: true }}
            transition={{ duration: 0.6, type: "spring" }}
          >
            <img
              src={image}
              alt={title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <motion.button
              className="absolute top-3 right-3 w-7 h-7 rounded-full bg-[#c8102e] flex items-center justify-center text-white shadow-lg"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleInfoClick}
              aria-label="Show statistics"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </motion.button>
            <StatsPopup
              stats={stats}
              isVisible={showStats}
              position={statsPosition}
            />
          </motion.div>

          {/* Info side */}
          <motion.div
            className="flex-1 text-center lg:text-left p-4 lg:p-0"
            variants={infoVariants.slide}
            initial="initial"
            whileInView="inView"
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <motion.h2
              className="text-3xl lg:text-4xl font-bold mb-2 text-[#c8102e]"
              variants={infoVariants.fade}
              initial="initial"
              whileInView="inView"
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
            >
              {title}
            </motion.h2>
            <motion.p
              className="text-lg text-white/80 max-w-md lg:max-w-none mx-auto lg:mx-0"
              variants={infoVariants.fade}
              initial="initial"
              whileInView="inView"
              viewport={{ once: true }}
              transition={{ delay: 0.5 }}
            >
              {description}
            </motion.p>
            <motion.div
              className="flex flex-wrap gap-2 mt-4 justify-center lg:justify-start"
              variants={infoVariants.fade}
              initial="initial"
              whileInView="inView"
              viewport={{ once: true }}
              transition={{ delay: 0.6 }}
            >
              {ratings.map((rating, i) => (
                <RatingDisplay
                  key={i}
                  value={rating.value}
                  label={rating.label}
                  delay={i * 0.1 + 0.6}
                />
              ))}
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

// Final section
const FinalSection = ({ scrollYProgress }) => {
  const opacity = useTransform(scrollYProgress, [0.8, 0.95], [0, 1]);
  const y = useTransform(scrollYProgress, [0.8, 0.95], [30, 0]);

  const springY = useSpring(y, { stiffness: 120, damping: 20 });

  return (
    <section className="h-screen flex flex-col items-center justify-center relative px-4">
      <motion.div
        className="absolute inset-0 flex items-center justify-center flex-col gap-6"
        style={{ opacity, y: springY }}
      >
        <motion.div
          className="bg-gradient-to-r from-[#c8102e] to-[#8a0f2a] text-white px-6 py-3 rounded-full font-bold text-lg shadow-lg shadow-[#c8102e]/30 text-center"
          whileHover={{
            scale: 1.05,
            boxShadow: "0 0 30px rgba(200, 16, 46, 0.5)",
          }}
        >
          Liverpool • You'll Never Walk Alone
        </motion.div>

        <motion.div
          className="flex flex-wrap gap-3 justify-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          viewport={{ once: true }}
        >
          {["Anfield", "1892", "YNWA", "6 UCL", "19 Titles", "8 FA Cups"].map(
            (item, i) => (
              <motion.div
                key={i}
                className="bg-white/10 text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm"
                whileHover={{ scale: 1.1 }}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                {item}
              </motion.div>
            )
          )}
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs opacity-70 flex items-center gap-2"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5 }}
      >
        <span>Scroll to top</span>
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 19V5M12 5L5 12M12 5L19 12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      </motion.div>
    </section>
  );
};

// Main Component
export default function FootballStatsScroll() {
  const containerRef = useRef(null);
  const [activeSection, setActiveSection] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Create motion values for parallax effects
  const skyY = useTransform(scrollYProgress, [0, 1], ["0%", "-50%"]);
  const cloudsY = useTransform(scrollYProgress, [0, 1], ["0%", "-20%"]);
  const starsY = useTransform(scrollYProgress, [0, 1], ["0%", "-80%"]);

  // Track active section and provide scroll-to functionality
  useEffect(() => {
    const sections = document.querySelectorAll("section");
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      // Find the active section based on scroll progress
      let newActiveSection = 0;
      for (let i = 0; i < sections.length; i++) {
        const rect = sections[i].getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.5) {
          newActiveSection = i;
        }
      }
      setActiveSection(newActiveSection);
    });

    return () => unsubscribe();
  }, [scrollYProgress]);

  // Starry background effect
  const stars = useMemo(() => {
    return Array.from({ length: 80 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: Math.random() * 2 + 1,
      opacity: Math.random() * 0.7 + 0.3,
    }));
  }, []);

  // Single image data with different animations and stats
  const imageData = useMemo(
    () => [
      {
        image: "/images/@liverpoolfc - RGñôDownload.JPEG-1.jpeg",
        title: "Premier League Titles",
        description:
          "19 league titles make Liverpool one of England's most successful clubs.",
        stats: [
          { label: "First Title", value: "1901" },
          { label: "Most Recent", value: "2020" },
          { label: "Record Holder", value: "Bob Paisley (6)" },
        ],
        ratings: [
          { value: "19", label: "Titles" },
          { value: "95%", label: "Success" },
          { value: "1st", label: "In England" },
          { value: "⭐", label: "Elite" },
        ],
        animationType: "glow",
        range: [0.1, 0.25],
      },
      {
        image: "/images/@liverpoolfc - RGñôDownload.JPEG-2jpeg",
        title: "European Glory",
        description:
          "6 European Cups cement Liverpool's legacy as a European powerhouse.",
        stats: [
          { label: "First European Cup", value: "1977" },
          { label: "Most Recent", value: "2019" },
          { label: "Iconic Final", value: "Istanbul 2005" },
        ],
        ratings: [
          { value: "6", label: "UCL Titles" },
          { value: "3", label: "UEFA Cups" },
          { value: "4", label: "Super Cups" },
          { value: "⭐", label: "Legendary" },
        ],
        animationType: "flip",
        range: [0.25, 0.4],
      },
      {
        image: "/images/@liverpoolfc - RGñôDownload.JPEG-3.jpeg",
        title: "Anfield Stadium",
        description:
          "The legendary Anfield with a capacity of over 61,000 fans.",
        stats: [
          { label: "Capacity", value: "61,000" },
          { label: "Opened", value: "1884" },
          { label: "Record Attendance", value: "61,905" },
        ],
        ratings: [
          { value: "61k", label: "Capacity" },
          { value: "138", label: "Years" },
          { value: "100%", label: "Atmosphere" },
          { value: "⭐", label: "Iconic" },
        ],
        animationType: "scale",
        range: [0.4, 0.55],
      },
      {
        image: "/images/@liverpoolfc - RGñôDownload.JPEG-10.jpeg",
        title: "Established 1892",
        description:
          "Liverpool FC was founded in 1892 and has become a global institution.",
        stats: [
          { label: "Founder", value: "John Houlding" },
          { label: "First Captain", value: "Andrew Hannah" },
          { label: "First Manager", value: "William Barclay" },
        ],
        ratings: [
          { value: "132", label: "Years" },
          { value: "25+", label: "Major Trophies" },
          { value: "600M", label: "Fans Worldwide" },
          { value: "⭐", label: "Historic" },
        ],
        animationType: "rotate",
        range: [0.55, 0.7],
      },
      {
        image: "/images/@liverpoolfc - RGñôDownload.JPEG-9.jpeg",
        title: "FA Cup Success",
        description:
          "With 8 FA Cup victories, Liverpool has dominated England's premier cup competition.",
        stats: [
          { label: "First FA Cup", value: "1965" },
          { label: "Most Recent", value: "2022" },
          { label: "Record Win", value: "5-0 (1986)" },
        ],
        ratings: [
          { value: "8", label: "FA Cups" },
          { value: "15", label: "Finals" },
          { value: "87%", label: "Win Rate" },
          { value: "⭐", label: "Dominant" },
        ],
        animationType: "slide",
        range: [0.7, 0.85],
      },
    ],
    []
  );

  // Navigation sections
  const sectionNames = useMemo(
    () => [
      "Home",
      "Titles",
      "Europe",
      "Anfield",
      "History",
      "FA Cups",
      "Summary",
    ],
    []
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-[600vh] overflow-x-hidden bg-gradient-to-b from-[#050a18] via-[#1a1d25] to-[#2c3240]"
    >
      {/* Header with navigation */}
      <Header
        activeSection={activeSection}
        sectionNames={sectionNames}
        setActiveSection={setActiveSection}
      />
      {/* Animated sky background with stars */}
      <motion.div
        className="fixed inset-0 pointer-events-none"
        style={{
          y: skyY,
          background: "linear-gradient(to bottom, #050a18, #1a2b4a, #2c3240)",
        }}
      />
      {/* Stars */}
      <motion.div
        className="fixed inset-0 pointer-events-none"
        style={{ y: starsY }}
      >
        {stars.map((star) => (
          <motion.div
            key={star.id}
            className="absolute rounded-full bg-white"
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
            }}
            animate={{
              opacity: [star.opacity, star.opacity * 0.5, star.opacity],
            }}
            transition={{
              duration: Math.random() * 3 + 2,
              repeat: Infinity,
            }}
          />
        ))}
      </motion.div>
      {/* Moving clouds */}
      <motion.div
        className="fixed inset-0 pointer-events-none"
        style={{ y: cloudsY }}
      >
        <Cloud style={{ top: "10%", left: "5%" }} speed={40} />
        <Cloud style={{ top: "25%", left: "60%" }} speed={60} />
        <Cloud style={{ top: "40%", left: "30%" }} speed={50} />
        <Cloud style={{ top: "65%", left: "70%" }} speed={30} />
      </motion.div>
      {/* Floating player silhouettes */}
      <div className="fixed inset-0 pointer-events-none">
        <FloatingPlayer style={{ top: "20%", left: "15%" }} delay={0} />
        <FloatingPlayer style={{ top: "35%", left: "80%" }} delay={1} />
        <FloatingPlayer style={{ top: "60%", left: "25%" }} delay={2} />
      </div>
      {/* Hero Section */}
      <section className="h-screen flex flex-col items-center justify-center gap-3 text-neutral-200 relative px-4">
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-[#c8102e]/20 rounded-full blur-3xl"
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 8, repeat: Infinity }}
        />

        <motion.h1
          className="text-4xl md:text-5xl m-0 text-[#c8102e] font-bold z-10 text-center"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          LIVERPOOL FC
        </motion.h1>

        <motion.p
          className="opacity-90 m-0 text-sm z-10 text-center max-w-md"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          You'll Never Walk Alone • Anfield
        </motion.p>

        <motion.div
          className="flex gap-3 mt-6 flex-wrap justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {["Titles", "Europe", "Anfield", "History"].map((item, i) => (
            <motion.button
              key={i}
              onClick={() => scrollToSection(i + 1)}
              className="bg-[#c8102e] text-white text-xs px-3 py-1 rounded-full"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {item}
            </motion.button>
          ))}
        </motion.div>

        <motion.div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <span className="text-xs">Scroll to explore</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 5V19M12 19L19 12M12 19L5 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        </motion.div>
      </section>
      {/* Single Image Sections */}
      {imageData.map((item, index) => (
        <SingleImageDisplay
          key={index}
          image={item.image}
          title={item.title}
          description={item.description}
          stats={item.stats}
          ratings={item.ratings}
          animationType={item.animationType}
          progressRange={item.range}
          scrollYProgress={scrollYProgress}
          index={index}
        />
      ))}
      {/* Final Section */}
      <FinalSection scrollYProgress={scrollYProgress} />
    </div>
  );
}
