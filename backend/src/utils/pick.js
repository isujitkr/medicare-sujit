// Copy only the allowed keys that were sent. Empty strings become null.
const pick = (source, keys) =>
  Object.fromEntries(
    keys.filter((k) => source[k] !== undefined).map((k) => [k, source[k] === '' ? null : source[k]])
  );

module.exports = { pick };
