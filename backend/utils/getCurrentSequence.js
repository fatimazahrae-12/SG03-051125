const Counter = require("../models/counter.js");

async function getCurrentSequence(name) {
  const counter = await Counter.findById(name);
  if (!counter || counter.sequence_value == null || counter.sequence_value == undefined ) {
    return 1;
  }
  return counter.sequence_value + 1;
}

module.exports = getCurrentSequence;
