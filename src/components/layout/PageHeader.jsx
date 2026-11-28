import { motion } from "framer-motion";

export default function PageHeader({ icon: Icon, title, subtitle, rotate = "-1" }) {
  return (
    <div className="mb-6 sm:mb-10">
      <motion.div
        className={`inline-block max-w-full bg-black text-white px-4 py-2.5 sm:px-6 sm:py-3 border-[3px] sm:border-4 border-black mb-3 sm:mb-4 ${
          rotate === "1" ? "rotate-1" : "-rotate-1"
        }`}
        style={{ boxShadow: "5px 5px 0px 0px rgba(0,0,0,1)" }}
      >
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase flex items-center gap-2 sm:gap-3 break-words">
          {Icon && <Icon className="w-6 h-6 sm:w-8 sm:h-8 flex-shrink-0" />}
          {title}
        </h1>
      </motion.div>
      {subtitle && <p className="text-base sm:text-lg md:text-xl font-bold max-w-2xl">{subtitle}</p>}
    </div>
  );
}