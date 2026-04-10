import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Lightbulb, Archive, Settings } from "lucide-react";
import { getT } from "@/lib/translations";

export default function NavBar({ language }) {
  const location = useLocation();
  const t = getT(language);

  const links = [
    { to: "/", label: t("nav_home"), icon: Lightbulb },
    { to: "/archiv", label: t("nav_archive"), icon: Archive },
    { to: "/nastaveni", label: t("nav_settings"), icon: Settings },
  ];

  return (
    <nav className="bg-black border-b-4 border-black sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 flex items-center gap-0">
        {links.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to;
          return (
            <Link key={to} to={to}>
              <motion.div
                className={`flex items-center gap-2 px-5 py-4 font-black uppercase text-sm border-r-4 border-black cursor-pointer
                  ${active ? "bg-yellow-400 text-black" : "bg-black text-white hover:bg-white/10"}`}
                whileHover={!active ? { backgroundColor: "rgba(255,255,255,0.15)" } : {}}
                whileTap={{ scale: 0.97 }}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}