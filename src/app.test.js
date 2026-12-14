jest.mock("./repositories/rooms.repository");

const http = require("http");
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
});
