export default function PageShell({ children, maxWidth = "max-w-6xl" }) {
  return (
    <div className="min-h-screen bg-[#FAFAF9] px-3 py-6 sm:px-5 sm:py-8 md:px-8 md:py-10">
      <div className={`mx-auto w-full ${maxWidth}`}>{children}</div>
    </div>
  );
}