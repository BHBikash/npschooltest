// Small helpers shared by the tests. No database or running server is needed:
// the database models are replaced by simple in-memory stand-ins.
const path = require("node:path");

// Put a stand-in in place of a module BEFORE the code under test loads it
const replaceModule = (relativeToTests, exportsValue) => {
  const resolved = require.resolve(path.join(__dirname, relativeToTests));
  require.cache[resolved] = { id: resolved, filename: resolved, loaded: true, exports: exportsValue };
};

// Runs an Express handler with fake request/response objects and reports what happened
const call = async (handler, body = {}, extra = {}) => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
  let error = null;
  await handler({ body, query: {}, ...extra }, res, (err) => {
    error = err || null;
  });
  return { res, error };
};

// Same, for an installed package (e.g. "web-push")
const replacePackage = (name, exportsValue) => {
  const resolved = require.resolve(name);
  require.cache[resolved] = { id: resolved, filename: resolved, loaded: true, exports: exportsValue };
};

module.exports = { replaceModule, replacePackage, call };
