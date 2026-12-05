import { writeFileSync, readFileSync } from "node:fs";

const prevEmojis = JSON.parse(readFileSync("emojis.json", "utf-8"));
const prevIds = {};
Object.values(prevEmojis).forEach((emojis) => {
  emojis.forEach((emoji) => {
    prevIds[emoji.emoji] = emoji.id;
  });
});
let lastId = Math.max(...Object.values(prevIds)) + 1;

fetch("https://raw.githubusercontent.com/github/gemoji/master/db/emoji.json")
  .then((response) => response.json())
  .then((data) => {
    const emojisWithId = data.map((emoji, index) => ({ ...emoji, id: prevIds[emoji.emoji] ?? lastId++ }));
    const mapped = Object.groupBy(emojisWithId, (item) => item.category);
    Object.values(mapped).forEach((emojis) => {
      emojis.forEach((emoji) => {
        emoji.name = emoji.aliases[0].replace(/_/g, " ");
        delete emoji.aliases;
        delete emoji.category;
      });
    });

    writeFileSync("emojis.json", JSON.stringify(mapped, undefined, 4));
  });
