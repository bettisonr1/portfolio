import NowSection from "./NowSection";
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

export default function App() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 md:px-8">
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
            className="border-2 border-black bg-[#87d8ff] px-3 py-2 text-black transition hover:-translate-y-0.5 hover:bg-[#63c6f6]"
          >
            Blog
          </a>
          <a
            href="#contact"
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

      <NowSection />

      <section
        id="blog"
        className="mb-8 border-4 border-black bg-[#fffaf0] p-6 shadow-[8px_8px_0_#000]"
      >
        <h2 className="mb-4 text-4xl uppercase tracking-wider">Blog</h2>
        {blogPosts.map((post) => (
          <article
            key={post.id}
            className="mb-4 border-2 border-black bg-[#d9ffd2] p-4 last:mb-0"
          >
            <h3 className="mb-2 text-3xl uppercase tracking-wide">{post.title}</h3>
            <p className="text-2xl leading-7 text-[#1f2937]">{post.excerpt}</p>
          </article>
        ))}
      </section>

      <section
        id="contact"
        className="border-4 border-black bg-[#fffaf0] p-6 shadow-[8px_8px_0_#000]"
      >
        <h2 className="mb-4 text-4xl uppercase tracking-wider">Contact</h2>
        {contacts.map(({ label, href, text }) => (
          <p key={label} className="mb-2 text-2xl last:mb-0">
            {label}:{" "}
            {href ? (
              <a
                href={href}
                className="underline decoration-2 underline-offset-4 hover:bg-[#ffcf56]"
                {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}
              >
                {text}
              </a>
            ) : (
              text
            )}
          </p>
        ))}
      </section>
    </main>
  );
}
