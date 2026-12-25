export default function Tag({ children }: { children: string }) {
  return (
    <li className="rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1 text-sm font-medium text-white/85">
      {children}
    </li>
  );
}
