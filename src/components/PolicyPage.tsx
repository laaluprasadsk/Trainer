import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export function PolicyPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: { title: string; body: string }[];
}) {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-8 sm:pt-20">
        <h1 className="max-w-4xl text-[clamp(2.75rem,7vw,5.5rem)]">{title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-steel">
          {intro}
        </p>
        <div className="mt-12 grid gap-10 lg:grid-cols-[220px_1fr]">
          <nav
            aria-label="On this page"
            className="hidden lg:block"
          >
            <ul className="sticky top-28 space-y-2 border-l-2 border-rubber/10 text-sm">
              {sections.map((s) => (
                <li key={s.title}>
                  <a
                    href={`#${slug(s.title)}`}
                    className="-ml-0.5 block border-l-2 border-transparent pl-4 text-steel hover:border-rubber hover:text-rubber"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="max-w-3xl space-y-4">
            {sections.map((section) => (
              <section
                key={section.title}
                id={slug(section.title)}
                className="scroll-mt-28 rounded-3xl bg-white p-7 ring-1 ring-rubber/10"
              >
                <h2 className="mb-3 text-2xl">{section.title}</h2>
                <p className="whitespace-pre-line leading-7 text-steel">
                  {section.body}
                </p>
              </section>
            ))}
            <p className="pt-4 text-sm text-steel">
              Questions?{" "}
              <Link className="font-semibold text-rubber underline" href="/contact">
                Contact Trainrr support
              </Link>
              .
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

const slug = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
