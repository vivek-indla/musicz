export default function Shelf({ title, children }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl md:text-2xl font-black mb-3">{title}</h2>
      <div className="flex gap-4 overflow-x-auto snap-x pb-3 -mx-4 px-4 md:mx-0 md:px-0">{children}</div>
    </section>
  );
}
