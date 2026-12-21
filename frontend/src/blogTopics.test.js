import assert from "node:assert/strict";
import { test } from "node:test";
import { groupPosts, topicOf } from "./blogTopics.js";

const zookeeper = { id: "https://medium.com/p/f0b98a2bc4ae", tags: ["distributed-locks", "apache-zookeeper"] };
const vietnam = { id: "https://medium.com/p/5af5cdd011e0", tags: ["vietnam", "cao-bằng", "biketouring"] };

test("sorts by tag words, defaulting to travel", () => {
  assert.equal(topicOf(zookeeper), "tech");
  assert.equal(topicOf(vietnam), "travel");
  assert.equal(topicOf({ id: "x", tags: ["thailand"] }), "travel");
  assert.equal(topicOf({ id: "x" }), "travel");
});

test("an override wins over the tags", () => {
  assert.equal(topicOf(vietnam, { "5af5cdd011e0": "tech" }), "tech");
});

test("puts tech first and leaves out empty topics", () => {
  assert.deepEqual(groupPosts([vietnam, zookeeper]).map((g) => g.topic), ["tech", "travel"]);
  assert.deepEqual(groupPosts([vietnam]).map((g) => g.topic), ["travel"]);
  assert.deepEqual(groupPosts([]), []);
});
