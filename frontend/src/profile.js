// Everything personal on the site lives here. Edit this file, commit, and the
// deploy workflow publishes it. A contact field left empty ("") is hidden.

const profile = {
  name: "Rob Bettison",
  tagline: "Fullstack engineer building AI agent systems",
  // One or two sentences for search results and link previews.
  description:
    "Rob Bettison is a fullstack engineer with nine years' experience, building AI agent systems with Java, Node.js and Python.",
  // Paragraphs under the tagline.
  about: [
    "I've spent nine years building software in product companies and large enterprises, in London and Madrid. These days I work on AI agents: automating slow manual processes and connecting agents to the tools teams already use.",
    "I do my best work in small, focused teams where I can own a problem from start to finish."
  ],
  skills: ["Java", "Node.js", "Python", "LangGraph", "MCP", "AWS", "Azure"],
  // Newest first. Client names are left out on purpose.
  experience: [
    {
      company: "Deloitte",
      place: "London",
      role: "Fullstack Engineer",
      dates: "Jan 2025 – now",
      summary:
        "Building AI agent systems for enterprise clients. Led an automated test data profiling pipeline that turned an hours-long manual process into minutes."
    },
    {
      company: "Deloitte",
      place: "Madrid",
      role: "Fullstack Engineer",
      dates: "Jan 2023 – May 2024",
      summary: "Built a serverless ticketing service on AWS, and sped up a client's APIs by optimising their SQL."
    },
    {
      company: "Deloitte",
      place: "London",
      role: "Fullstack Engineer",
      dates: "Sep 2020 – Jan 2023",
      summary:
        "Delivered a claims feature in Java Spring for an automotive client, moved its front end to React, and mentored team members."
    },
    {
      company: "Keytree",
      place: "London",
      role: "Fullstack Engineer",
      dates: "Sep 2017 – Sep 2020",
      summary:
        "Led backend Java development of an iOS sales assistant app for a luxury fashion retailer. Deloitte acquired Keytree in 2020."
    }
  ],
  education: "Computer Science MSc and Mathematics BSc, University of Bristol, 2013 – 2017",
  email: "bettison.rob1@gmail.com",
  phone: "",
  location: "",
  linkedin: "https://www.linkedin.com/in/rob-bettison-266916ba/",
  github: "https://github.com/bettisonr1",
  // The Blog section lists posts from here (the daily feed job reads the
  // Medium username from the MEDIUM_USER repo variable, default rob.bettison94).
  medium: "https://medium.com/@rob.bettison94",
  // Posts are sorted into Tech or Travel by their Medium tags (see blogTopics.js).
  // To move one that lands in the wrong group, add its Medium id (the code at the
  // end of its URL), e.g. { "f0b98a2bc4ae": "tech" }.
  blogTopics: {},
  cv: "" // e.g. "/cv.pdf" with the file in frontend/public/
};

export default profile;
