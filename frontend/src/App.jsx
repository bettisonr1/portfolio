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
    <main className="container">
      <header className="hero">
        <h1>Your Name</h1>
        <p>Software Engineer | Builder | Problem Solver</p>
        <div className="links">
          <a href="#blog">Blog</a>
          <a href="#contact">Contact</a>
          <a href="/cv.pdf" target="_blank" rel="noreferrer">
            View CV
          </a>
        </div>
      </header>

      <section id="blog">
        <h2>Blog</h2>
        {blogPosts.map((post) => (
          <article key={post.id} className="card">
            <h3>{post.title}</h3>
            <p>{post.excerpt}</p>
          </article>
        ))}
      </section>

      <section id="contact">
        <h2>Contact</h2>
        <p>Email: hello@example.com</p>
        <p>LinkedIn: linkedin.com/in/your-profile</p>
        <p>GitHub: github.com/your-username</p>
      </section>
    </main>
  );
}
