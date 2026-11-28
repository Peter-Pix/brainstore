export default function Section({ kicker, title, id, children, className = "", dark = false }) {
  return (
    <section id={id} className={`mx-auto w-full max-w-6xl px-4 sm:px-8 py-12 sm:py-20 ${className}`}>
      {kicker && (
        <p
          className={`font-black uppercase text-[10px] sm:text-xs tracking-[0.18em] ${
            dark ? "text-white/45" : "text-black/45"
          }`}
        >
          {kicker}
        </p>
      )}
      {title && (
        <h2 className="font-heading font-black uppercase text-2xl sm:text-4xl leading-[1.05] mt-3 max-w-3xl">
          {title}
        </h2>
      )}
      <div className="mt-7 sm:mt-10">{children}</div>
    </section>
  );
}