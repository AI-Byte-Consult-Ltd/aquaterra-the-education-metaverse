/** The striped awning of the shop, over the top of the page. */
export default function Awning({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`flex overflow-hidden ${className}`}>
      {Array.from({ length: 11 }, (_, i) => (
        <span key={i} className={`h-full flex-1 rounded-b-full border-b-[3px] border-[#17203a] shadow-[inset_0_-10px_14px_rgba(8,20,50,0.22)] ${i % 2 ? "bg-[#f7fbff]" : "bg-[#18a9d6]"}`} />
      ))}
    </div>
  );
}
