import { Link, useLocation } from "react-router-dom";
import { Lightbulb, Archive, Settings, Globe, Info, Mail } from "lucide-react";
import { getT } from "@/lib/translations";

export default function NavBar({ language }) {
  const location = useLocation();
  const t = getT(language);

  const links = [
    { to: "/", label: t("nav_home"), icon: Lightbulb },
    { to: "/archiv", label: t("nav_archive"), icon: Archive },
    { to: "/nastaveni", label: t("nav_settings"), icon: Settings },
    { to: "/o-aplikaci", label: t("nav_about"), icon: Info },
    { to: "/kontakt", label: t("nav_contact"), icon: Mail },
    { to: "/uvod", label: "WEB", icon: Globe },
  ];

  return (
    <nav className="bg-black border-b-4 border-black sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-2 sm:px-4 md:px-8 flex items-stretch overflow-x-auto">
        {links.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-5 py-3.5 sm:py-4 font-black uppercase text-[11px] sm:text-sm border-r-2 sm:border-r-4 border-black flex-shrink-0 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-yellow-400 ${
                active
                  ? "bg-yellow-400 text-black shadow-[inset_0_-4px_0_0_rgba(0,0,0,1)]"
                  : "bg-black text-white hover:bg-white/15"
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="whitespace-nowrap">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}