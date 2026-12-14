const _ = require("lodash");
const repository = require("../repositories/bookings.repository");
const roomsRepository = require("../repositories/rooms.repository");

const OPENING_HOUR = 8;
const CLOSING_HOUR = 18;
const MAX_DURATION_MS = 4 * 60 * 60 * 1000;

class BookingRuleError extends Error {
  constructor(message) {
    super(message);
    this.code = "BOOKING_RULE";
  }
}

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.code = "VALIDATION";
  }
}

function toDate(value) {
  return new Date(String(value).replace(" ", "T"));
}

function minutesOfDay(date) {
  return date.getHours() * 60 + date.getMinutes();
}

// Deux créneaux se chevauchent si chacun commence avant la fin de l'autre.
// Couvre aussi le cas où le nouveau créneau englobe entièrement l'ancien.
function overlaps(a, b) {
  return a.start < b.end && b.start < a.end;
}

function checkRules(booking, existing) {
  const start = toDate(booking.start);
  const end = toDate(booking.end);
  if (
    minutesOfDay(start) < OPENING_HOUR * 60 ||
    minutesOfDay(end) > CLOSING_HOUR * 60
  ) {
    throw new BookingRuleError(
      "La salle est fermée sur ce créneau (ouverture 8h–18h)",
    );
  }
  if (end - start > MAX_DURATION_MS) {
    throw new BookingRuleError("Une réservation dure 4 heures au maximum");
  }
  const clash = existing.find((other) =>
    overlaps(
      { start, end },
      { start: toDate(other.start_at), end: toDate(other.end_at) },
    ),
  );
  if (clash) {
    throw new BookingRuleError(`Créneau déjà réservé : ${clash.title}`);
  }
}

async function listBookings() {
  return _.sortBy(await repository.findAll(), "start_at");
}

async function searchBookings(q) {
  return repository.search(q);
}

// Vérifie la forme de la saisie et renvoie une version normalisée.
async function validateInput(input) {
  const { roomId, title, start, end } = input ?? {};

  const id = Number(roomId);
  if (!Number.isInteger(id) || id <= 0 || !(await roomsRepository.exists(id))) {
    throw new ValidationError("Salle inconnue");
  }
  if (typeof title !== "string" || title.trim() === "") {
    throw new ValidationError("Le titre est obligatoire");
  }
  const startDate = toDate(start);
  const endDate = toDate(end);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    throw new ValidationError("Les dates de début et de fin sont invalides");
  }
  if (endDate <= startDate) {
    throw new ValidationError("La fin doit être après le début");
  }
  return { roomId: id, title: title.trim(), start, end };
}

async function createBooking(rawInput) {
  const input = await validateInput(rawInput);
  const existing = await repository.findByRoom(input.roomId);
  checkRules(input, existing);
  return repository.insert(input);
}

module.exports = {
  listBookings,
  searchBookings,
  createBooking,
  checkRules,
  BookingRuleError,
  ValidationError,
};
