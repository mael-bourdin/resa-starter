jest.mock("./repositories/rooms.repository");

const rooms = require("./repositories/rooms.repository");
const app = require("./app");

let server;
let base;

beforeAll((done) => {
  server = app.listen(0, () => {
    base = `http://localhost:${server.address().port}`;
    done();
  });
});

afterAll((done) => {
  server.close(done);
});

describe("durcissement HTTP", () => {
  test("envoie une Content-Security-Policy et pas X-Powered-By", async () => {
    const res = await fetch(`${base}/`);
    expect(res.headers.get("content-security-policy")).toContain(
      "default-src 'self'",
    );
    expect(res.headers.get("x-powered-by")).toBeNull();
  });

  test("limite CORS à l'origine de l'application", async () => {
    const res = await fetch(`${base}/api/rooms`, {
      headers: { Origin: "https://evil.example" },
    });
    expect(res.headers.get("access-control-allow-origin")).not.toBe("*");
    expect(res.headers.get("access-control-allow-origin")).not.toBe(
      "https://evil.example",
    );
  });

  test("une erreur 500 ne renvoie jamais la pile d'appels", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    rooms.findAll.mockRejectedValue(new Error("secret interne"));
    const res = await fetch(`${base}/api/rooms`);
    const body = await res.text();
    expect(res.status).toBe(500);
    expect(body).not.toContain("secret interne");
    expect(body).not.toContain("stack");
    expect(body).not.toContain("at ");
  });

  test("envoie X-Frame-Options et pas upgrade-insecure-requests (HTTP local)", async () => {
    const res = await fetch(`${base}/`);
    expect(res.headers.get("x-frame-options")).toBe("SAMEORIGIN");
    expect(res.headers.get("content-security-policy")).not.toContain(
      "upgrade-insecure-requests",
    );
  });

  test("un JSON invalide renvoie 400 avec un message, pas 500", async () => {
    const res = await fetch(`${base}/api/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{pas du json",
    });
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBeTruthy();
    expect(JSON.stringify(body)).not.toContain("stack");
  });
});
