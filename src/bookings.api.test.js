// Tests d'API de POST /api/bookings, la base est simulée avec jest.mock.
jest.mock("./repositories/bookings.repository");
jest.mock("./repositories/rooms.repository");

const bookingsRepository = require("./repositories/bookings.repository");
const roomsRepository = require("./repositories/rooms.repository");
const app = require("./app");

// Cours B3 DEV en F205 (salle 2) le 14/12 de 10h à 13h, comme dans db/init.sql
const coursB3 = {
  title: "B3 DEV — Environnement de développement",
  start_at: "2026-12-14 10:00",
  end_at: "2026-12-14 13:00",
};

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

beforeEach(() => {
  roomsRepository.exists.mockImplementation(async (id) => id >= 1 && id <= 4);
  bookingsRepository.findByRoom.mockImplementation(async (roomId) =>
    roomId === 2 ? [coursB3] : [],
  );
  bookingsRepository.insert.mockImplementation(async (b) => ({ id: 99, ...b }));
});

function post(body) {
  return fetch(`${base}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const valid = {
  roomId: 2,
  title: "Réunion",
  start: "2026-12-15T09:00",
  end: "2026-12-15T10:00",
};

describe("POST /api/bookings", () => {
  test.each([
    ["fin avant début", { start: "2026-12-15T11:00", end: "2026-12-15T10:00" }],
    ["salle inconnue", { roomId: 999 }],
    ["objet vide", { title: "" }],
    [
      "avant l'ouverture (7h-9h)",
      { start: "2026-12-15T07:00", end: "2026-12-15T09:00" },
    ],
    [
      "plus de 4 heures",
      { start: "2026-12-15T08:00", end: "2026-12-15T12:30" },
    ],
    [
      "sur deux jours (23h-1h)",
      { start: "2026-12-15T23:00", end: "2026-12-16T01:00" },
    ],
  ])("%s : 400 avec un message", async (_label, change) => {
    const res = await post({ ...valid, ...change });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBeTruthy();
  });

  test("F205 le 14/12 de 11h à 12h, pendant le cours : 409", async () => {
    const res = await post({
      ...valid,
      start: "2026-12-14T11:00",
      end: "2026-12-14T12:00",
    });
    expect(res.status).toBe(409);
    expect((await res.json()).error).toMatch("déjà réservé");
  });

  test("un créneau libre : 201", async () => {
    const res = await post(valid);
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ id: 99, title: "Réunion" });
  });
});
