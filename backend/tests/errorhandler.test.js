const test = require("node:test");
const assert = require("node:assert/strict");
const errorHandler = require("../middleware/errorhandler");

const run = (err, resStatus = 200, env = "development") => {
  process.env.NODE_ENV = env;
  const out = {};
  const res = {
    statusCode: resStatus,
    status(code) {
      out.status = code;
      return this;
    },
    json(body) {
      out.body = body;
      return this;
    }
  };
  const original = console.error;
  console.error = () => {};
  errorHandler(err, {}, res, () => {});
  console.error = original;
  return out;
};

test("uses the status the route set before throwing", () => {
  assert.equal(run(new Error("Not authorized"), 401).status, 401);
  assert.equal(run(new Error("Missing"), 404, "production").status, 404);
});

test("an unexpected error becomes a 500", () => {
  assert.equal(run(new Error("boom")).status, 500);
});

test("hides internal details on a live site, shows them while developing", () => {
  assert.equal(run(new Error("db password leaked"), 200, "production").body.message, "Something went wrong on the server");
  assert.equal(run(new Error("db password leaked"), 200, "development").body.message, "db password leaked");
});

test("upload and database problems are reported as bad requests", () => {
  const rejected = Object.assign(new Error("Only JPG and PNG images are allowed"), { statusCode: 400 });
  assert.equal(run(rejected).status, 400);
  const tooBig = Object.assign(new Error("File too large"), { name: "MulterError", code: "LIMIT_FILE_SIZE" });
  assert.equal(run(tooBig).body.message, "That file is too large");
  assert.equal(run(Object.assign(new Error("x"), { name: "CastError" })).status, 400);
  assert.equal(run(Object.assign(new Error("x"), { code: 11000 })).status, 409);
});
