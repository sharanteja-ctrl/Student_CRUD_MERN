import assert from "node:assert/strict";
import test from "node:test";
import jwt from "jsonwebtoken";
import requireAuth from "./requireAuth.js";

const secret = "test-only-jwt-secret-that-is-not-for-use";
process.env.JWT_SECRET = secret;

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

function createRequest(authorization = "") {
  return { get: () => authorization };
}

test("rejects requests without a Bearer token", () => {
  const res = createResponse();
  let nextCalled = false;

  requireAuth(createRequest(), res, () => { nextCalled = true; });

  assert.equal(res.statusCode, 401);
  assert.equal(nextCalled, false);
});

test("accepts a valid token and exposes its subject", () => {
  const userId = "user-123";
  const token = jwt.sign({ sub: userId }, secret, { algorithm: "HS256", expiresIn: "1h" });
  const req = createRequest(`Bearer ${token}`);
  let nextCalled = false;

  requireAuth(req, createResponse(), () => { nextCalled = true; });

  assert.equal(req.userId, userId);
  assert.equal(nextCalled, true);
});

test("rejects expired tokens", () => {
  const token = jwt.sign({ sub: "user-123" }, secret, { algorithm: "HS256", expiresIn: -1 });
  const res = createResponse();

  requireAuth(createRequest(`Bearer ${token}`), res, () => {});

  assert.equal(res.statusCode, 401);
  assert.equal(res.body.message, "Authentication token expired.");
});
