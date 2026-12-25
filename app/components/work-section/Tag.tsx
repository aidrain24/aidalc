export default function Tag({ children }: { children: string }) {
  return (
    <li className="whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm font-medium text-white/85">
      {children}
    </li>
  );
}
