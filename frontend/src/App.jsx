import { useEffect, useState } from "react";
import NowSection from "./NowSection";
import Section from "./Section";
import profile from "./profile";

// Strips the scheme so links read as "linkedin.com/in/..." on the page.
const display = (url) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

const contacts = [
  profile.email && { label: "Email", href: `mailto:${profile.email}`, text: profile.email },
  profile.phone && { label: "Phone", href: `tel:${profile.phone.replace(/\s/g, "")}`, text: profile.phone },
  profile.location && { label: "Location", text: profile.location },
  profile.linkedin && { label: "LinkedIn", href: profile.linkedin, text: display(profile.linkedin) },
  profile.github && { label: "GitHub", href: profile.github, text: display(profile.github) }
].filter(Boolean);

const blogPosts = [
  {
    id: 1,
    title: "Welcome to my portfolio",
    excerpt: "This is where I will share updates, lessons, and project stories."
  },
  {
    id: 2,
    title: "Building in public",
    excerpt: "I plan to document architecture, failures, and wins as I grow."
  }
];

const SECTIONS = ["now", "blog", "contact"];

// Wide screens start with every panel open; phones start with them closed so
// the whole site fits in about one screen. A #section link opens its panel.
function initialOpen() {
  const startOpen = !window.matchMedia("(max-width: 639px)").matches;
  const open = Object.fromEntries(SECTIONS.map((id) => [id, startOpen]));
  const target = window.location.hash.slice(1);
  if (target in open) open[target] = true;
  return open;
}

export default function App() {
  const [open, setOpen] = useState(initialOpen);
  const toggle = (id) => (value) => setOpen((o) => ({ ...o, [id]: value }));
  const allOpen = SECTIONS.every((id) => open[id]);

  useEffect(() => {
    const onHash = () => {
      const id = window.location.hash.slice(1);
      if (SECTIONS.includes(id)) setOpen((o) => ({ ...o, [id]: true }));
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  return (
    // Desktop (lg+): two columns, with the About card pinned on the left while
    // the sections scroll past on the right. Below lg it stays one column.
    // The header is styled from here so its own markup stays unchanged.
    <main className="mx-auto max-w-4xl px-4 py-10 md:px-8 lg:grid lg:max-w-7xl lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-start lg:gap-10 lg:[&>header]:sticky lg:[&>header]:top-10 lg:[&>header]:mb-0 lg:[&>header]:max-h-[calc(100vh-5rem)] lg:[&>header]:overflow-y-auto">
      <header className="mb-8 border-4 border-black bg-[#fef7d7] p-6 shadow-[8px_8px_0_#000]">
        <p className="mb-2 inline-block border-2 border-black bg-[#ffcf56] px-2 py-1 text-lg uppercase tracking-wider">
          Retro Portfolio Mode
        </p>
        <h1 className="mb-2 text-5xl uppercase tracking-widest text-[#0f172a]">
          {profile.name}
        </h1>
        <p className="text-2xl text-[#1f2937]">
          {profile.tagline}
        </p>
        <div className="mt-5 flex flex-wrap gap-3 text-xl">
          <a
            href="#blog"
            onClick={() => toggle("blog")(true)}
            className="border-2 border-black bg-[#87d8ff] px-3 py-2 text-black transition hover:-translate-y-0.5 hover:bg-[#63c6f6]"
          >
            Blog
          </a>
          <a
            href="#contact"
            onClick={() => toggle("contact")(true)}
            className="border-2 border-black bg-[#87d8ff] px-3 py-2 text-black transition hover:-translate-y-0.5 hover:bg-[#63c6f6]"
          >
            Contact
          </a>
          {profile.cv && (
            <a
              className="border-2 border-black bg-[#ff8f8f] px-3 py-2 text-black transition hover:-translate-y-0.5 hover:bg-[#f77272]"
              href={profile.cv}
              target="_blank"
              rel="noreferrer"
            >
              View CV
            </a>
          )}
        </div>
      </header>

      <div>
        <div className="-mt-3 mb-3 flex justify-end lg:mt-0">
          <button
            type="button"
            onClick={() => setOpen(Object.fromEntries(SECTIONS.map((id) => [id, !allOpen])))}
            className="border-2 border-black bg-[#fffaf0] px-3 py-1.5 text-lg uppercase hover:bg-[#ffcf56]"
          >
            {allOpen ? "Close all" : "Open all"}
          </button>
        </div>

        <NowSection open={open.now} onToggle={toggle("now")} />

        <Section
          id="blog"
          title="Blog"
          meta={`${blogPosts.length} ${blogPosts.length === 1 ? "post" : "posts"}`}
          open={open.blog}
          onToggle={toggle("blog")}
        >
          {blogPosts.map((post) => (
            <article
              key={post.id}
              className="mb-4 border-2 border-black bg-[#d9ffd2] p-4 last:mb-0"
            >
              <h3 className="mb-2 text-3xl uppercase tracking-wide">{post.title}</h3>
              <p className="text-2xl leading-7 text-[#1f2937]">{post.excerpt}</p>
            </article>
          ))}
        </Section>

        <Section
          id="contact"
          title="Contact"
          meta={contacts.map(({ label }) => label).join(" · ")}
          open={open.contact}
          onToggle={toggle("contact")}
        >
          {contacts.map(({ label, href, text }) => (
            <p key={label} className="mb-2 text-2xl last:mb-0">
              {label}:{" "}
              {href ? (
                <a
                  href={href}
                  className="underline decoration-2 underline-offset-4 [overflow-wrap:anywhere] hover:bg-[#ffcf56]"
                  {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}
                >
                  {text}
                </a>
              ) : (
                text
              )}
            </p>
          ))}
        </Section>
      </div>
    </main>
  );
}
