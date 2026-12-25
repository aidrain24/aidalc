import Image from "next/image";
import Link from "next/link";
import { syne } from "./fonts";

export default function NotFound() {
  return (
    <main id="main-content" className="flex min-h-dvh flex-col items-center justify-center gap-6 px-2 py-24 text-center">
      <Image src="/pnf.svg" width={120} height={120} alt="" />
      <h1 className={`${syne.className} text-[2rem] font-bold leading-tight sm:text-4xl md:text-6xl`}>
        Page not found
      </h1>
      <p className="max-w-md text-white/75">
        The page you are looking for does not exist or may have moved.
      </p>
      <Link
        href="/"
        className="flex min-h-12 items-center justify-center rounded-full border border-white/30 px-6 py-3 font-semibold transition hover:border-accent hover:text-accent"
      >
        Back to home
      </Link>
    </main>
  );
}
