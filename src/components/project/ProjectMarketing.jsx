export default function ProjectMarketing({ session, t }) {
  const data = session.marketing_data || {};
  const sections = [
    { key: "tactics", title: t("tactics_title"), color: "bg-pink-400", items: data.tactics?.length ? data.tactics : session.marketing_ideas || [] },
    { key: "usps", title: t("usps_title"), color: "bg-yellow-400", items: data.usps || [] },
    { key: "channels", title: t("channels_title"), color: "bg-green-400", items: data.channels || [] },
    { key: "viral", title: t("viral_title"), color: "bg-blue-400", items: data.viral_ideas || [] },
  ].filter((section) => section.items.length > 0);

  if (sections.length === 0) {
    return (
      <div
        className="border-4 border-black bg-white p-8 text-center"
        style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
      >
        <p className="font-bold text-black/60">{t("project_no_marketing")}</p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-5">
      {sections.map((section) => (
        <div
          key={section.key}
          className={`border-4 border-black ${section.color} p-5`}
          style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}
        >
          <h3 className="text-xl font-black uppercase mb-3">{section.title}</h3>
          <div className="space-y-2">
            {section.items.map((item, i) => (
              <div key={i} className="bg-white border-[3px] border-black p-3 flex items-start gap-2">
                <span className="bg-black text-white font-black text-[10px] px-1.5 py-0.5 flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <p className="font-bold text-sm leading-snug">{item}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}