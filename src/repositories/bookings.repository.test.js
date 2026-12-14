jest.mock("../db");

const pool = require("../db");
const { search } = require("./bookings.repository");

beforeEach(() => {
  pool.query.mockReset();
  pool.query.mockResolvedValue({ rows: [] });
});

describe("search", () => {
  test("ne concatène jamais la saisie dans le SQL", async () => {
    const payload = "' OR 1=1 --";
    await search(payload);

    const [sql, params] = pool.query.mock.calls[0];
    expect(sql).not.toContain(payload);
    expect(sql).toContain("$1");
    expect(params).toEqual([`%${payload}%`]);
  });

  test("échappe les jokers LIKE saisis", async () => {
    await search("100%_\\");

    const [, params] = pool.query.mock.calls[0];
    expect(params).toEqual(["%100\\%\\_\\\\%"]);
  });
});
