const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const { replaceModule, call } = require("./helpers");

process.env.JWT_SECRET = "test-secret-test-secret-test-secret-123";

const users = [];
replaceModule("../models/user", {
  findOne: async ({ email }) => users.find((u) => u.email === email) || null,
  findById: async (id) => users.find((u) => u._id === id) || null
});
const { login, changePassword } = require("../controllers/authcontroller");

const addUser = async (email, password, role = "admin") => {
  const user = { _id: `id-${email}`, name: "Test Admin", email, role, password: await bcrypt.hash(password, 4), save: async () => user };
  users.push(user);
  return user;
};

test("signs in with the right email and password", async () => {
  await addUser("ok@school.test", "Secret123");
  const { res, error } = await call(login, { email: "ok@school.test", password: "Secret123" });
  assert.equal(error, null);
  assert.equal(res.body.role, "admin");
  assert.ok(res.body.token);
  assert.equal(res.body.password, undefined);
});

test("the email is not case-sensitive and spaces are ignored", async () => {
  await addUser("case@school.test", "Secret123");
  const { res, error } = await call(login, { email: "  CASE@School.Test ", password: "Secret123" });
  assert.equal(error, null);
  assert.ok(res.body.token);
});

test("a wrong password and an unknown email give the same answer", async () => {
  await addUser("wrong@school.test", "Secret123");
  const wrong = await call(login, { email: "wrong@school.test", password: "nope" });
  const unknown = await call(login, { email: "nobody@school.test", password: "nope" });
  for (const result of [wrong, unknown]) {
    assert.equal(result.res.statusCode, 401);
    assert.equal(result.error.message, "Invalid email or password");
  }
});

test("five wrong passwords lock the account, even for the right password", async () => {
  await addUser("lock@school.test", "Secret123");
  for (let i = 0; i < 5; i++) await call(login, { email: "lock@school.test", password: "bad" });
  const { res, error } = await call(login, { email: "lock@school.test", password: "Secret123" });
  assert.equal(res.statusCode, 429);
  assert.match(error.message, /Too many failed sign-in attempts/);
});

test("a signed-in admin can change their own password", async () => {
  const user = await addUser("change@school.test", "OldSecret1");
  const { res, error } = await call(changePassword, { currentPassword: "OldSecret1", newPassword: "NewSecret22" }, { user });
  assert.equal(error, null);
  assert.equal(res.body.message, "Password changed");
  assert.equal(await bcrypt.compare("NewSecret22", user.password), true);
});

test("changing the password needs the right current password and a strong enough new one", async () => {
  const user = await addUser("change2@school.test", "OldSecret1");

  const wrong = await call(changePassword, { currentPassword: "WRONG", newPassword: "NewSecret22" }, { user });
  assert.equal(wrong.res.statusCode, 400); // 400, not 401, so the admin panel does not sign them out
  assert.equal(wrong.error.message, "The current password is incorrect");

  const short = await call(changePassword, { currentPassword: "OldSecret1", newPassword: "short" }, { user });
  assert.equal(short.res.statusCode, 400);

  const same = await call(changePassword, { currentPassword: "OldSecret1", newPassword: "OldSecret1" }, { user });
  assert.equal(same.res.statusCode, 400);
});
