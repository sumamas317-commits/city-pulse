export function PageTitle({ title, text }: { title: string; text: string }) {
  return (
    <div className="pb-5">
      <h1 className="text-[30px] font-bold leading-tight tracking-[-0.02em] sm:text-[36px]">{title}</h1>
      <p className="max-w-[60ch] pt-1 text-[15px] text-mute">{text}</p>
    </div>
  );
}
