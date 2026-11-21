// Values in the address bar (?category=...) can arrive as lists or objects, not just text.
// Anything that isn't plain text is treated as "not provided", so it can never act as a database filter.
const queryString = (value) => (typeof value === "string" ? value.trim() : "");

module.exports = { queryString };
