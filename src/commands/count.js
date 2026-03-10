const { createReadStream } = require('fs');
const { pipeline } = require('stream/promises');
const { Transform } = require('stream');

async function count(inputPath) {
  try {
    let lines = 0;
    let words = 0;
    let characters = 0;
    let lastWasSpace = true;

    const transform = new Transform({
      transform(chunk, encoding, callback) {
        const str = chunk.toString();
        characters += str.length;
        for (let i = 0; i < str.length; i++) {
          if (str[i] === '\n') lines++;
          const isSpace = /\s/.test(str[i]);
          if (isSpace) {
            lastWasSpace = true;
          } else {
            if (lastWasSpace) words++;
            lastWasSpace = false;
          }
        }
        callback(null);
      },
      flush(callback) {
        console.log(`Lines: ${lines}`);
        console.log(`Words: ${words}`);
        console.log(`Characters: ${characters}`);
        callback(null);
      },
    });

    await pipeline(createReadStream(inputPath, { encoding: 'utf8' }), transform);
    return true;
  } catch {
    return false;
  }
}

module.exports = { count };
