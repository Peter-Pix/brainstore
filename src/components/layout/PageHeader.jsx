import { motion } from "framer-motion";

export default function PageHeader({ icon: Icon, title, subtitle, rotate = "-1" }) {
  return (
    <div className="mb-10">
      <motion.div
        className={`inline-block bg-black text-white px-6 py-3 border-4 border-black mb-4 ${
          rotate === "1" ? "rotate-1" : "-rotate-1"
        }`}
        style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
        whileHover={{ rotate: 0, scale: 1.02 }}
      >
        <h1 className="text-3xl md:text-4xl font-black uppercase flex items-center gap-3">
          {Icon && <Icon className="w-8 h-8 flex-shrink-0" />}
          {title}
        </h1>
      </motion.div>
      {subtitle && <p className="text-lg md:text-xl font-bold max-w-2xl">{subtitle}</p>}
    </div>
  );
}