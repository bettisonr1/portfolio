// Sorts Medium posts into Tech and Travel. A post is Tech when one of its tags
// contains a word below; everything else is Travel. `overrides` maps a Medium
// post id (the code at the end of its URL) to "tech" or "travel".

const TECH_WORDS = new Set(
  `ai agents algorithms angular anthropic api apache architecture automation aws azure backend bedrock
  chatgpt claude cloud coding computer css data database databases developer developers
  devops distributed docker embeddings engineering frontend fullstack gcp genai git github golang
  graphql infrastructure java javascript kafka kubernetes langchain langgraph learning linux llm llms
  machine mcp microservices ml mongodb nlp nodejs openai postgres postgresql programming python pytorch
  react redis rust security serverless software spring sql systems technology terraform testing
  typescript web zookeeper`.split(/\s+/)
);

export const TOPICS = [
  { topic: "tech", label: "Tech" },
  { topic: "travel", label: "Travel" }
];

export function topicOf(post, overrides = {}) {
  const id = (post.id ?? "").split("/").pop();
  if (overrides[id]) return overrides[id];
  const words = (post.tags ?? []).flatMap((tag) => tag.toLowerCase().split(/[^a-z0-9]+/));
  return words.some((word) => TECH_WORDS.has(word)) ? "tech" : "travel";
}

/** The topics that have posts, in TOPICS order, each with its posts. */
export function groupPosts(posts, overrides) {
  return TOPICS.map((t) => ({ ...t, posts: posts.filter((p) => topicOf(p, overrides) === t.topic) })).filter(
    (g) => g.posts.length > 0
  );
}
