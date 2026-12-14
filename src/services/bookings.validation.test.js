jest.mock("../repositories/bookings.repository");
jest.mock("../repositories/rooms.repository");

const bookingsRepository = require("../repositories/bookings.repository");
const roomsRepository = require("../repositories/rooms.repository");
const { createBooking } = require("./bookings.service");

const valid = {
  roomId: "1",
  title: "Cours",
  start: "2026-12-15T09:00",
  end: "2026-12-15T11:00",
};

beforeEach(() => {
  roomsRepository.exists.mockImplementation(async (id) => id === 1);
  bookingsRepository.findByRoom.mockResolvedValue([]);
  bookingsRepository.insert.mockImplementation(async (b) => ({ id: 1, ...b }));
});

async function expectValidationError(input, message) {
  await expect(createBooking(input)).rejects.toMatchObject({
    code: "VALIDATION",
    message: expect.stringMatching(message),
  });
}

describe("validation de la saisie", () => {
  test("accepte une saisie valide", async () => {
    await expect(createBooking(valid)).resolves.toMatchObject({ roomId: 1 });
  });

  test("refuse une salle inexistante", () =>
    expectValidationError({ ...valid, roomId: "99" }, /Salle/));

  test("refuse un titre vide", () =>
    expectValidationError({ ...valid, title: "   " }, /titre/));

  test("refuse une date invalide", () =>
    expectValidationError({ ...valid, start: "pas une date" }, /invalides/));

  test("refuse une fin avant le début", () =>
    expectValidationError(
      { ...valid, start: "2026-12-15T11:00", end: "2026-12-15T09:00" },
      /après le début/,
    ));

  test("refuse un corps absent", () =>
    expectValidationError(undefined, /Salle/));
});
