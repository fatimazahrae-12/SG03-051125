const Counter = require("../models/counter.js");

async function getNextSequence(name, session = null) {
  const updated = await Counter.findByIdAndUpdate(
    name,
    { $inc: { sequence_value: 1 } },
    { new: true, upsert: true, session } // crée le compteur si pas encore là
  );
  return updated.sequence_value;
}

module.exports = getNextSequence;