export function SectionHeading({ title }: { title: string }) {
  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
        {title}
      </h2>
    </div>
  );
}
