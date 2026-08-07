import { describe, it, expect, beforeEach, afterEach, mock } from "bun:test";
import { getTemperature } from "../../src/api/weather.ts";

function makeResponse(body: unknown, ok = true): Response {
  return {
    ok,
    json: async () => body,
  } as Response;
}

describe("getTemperature", () => {
  let originalFetch: typeof globalThis.fetch;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("devuelve la temperatura cuando current.temperature_2m existe (Celsius)", async () => {
    const fetchMock = mock(() =>
      Promise.resolve(makeResponse({ current: { temperature_2m: 22.5 } })),
    );
    globalThis.fetch = fetchMock as unknown as typeof globalThis.fetch;

    const result = await getTemperature(-34.61, -58.37, "C");
    expect(result).toBe(22.5);

    const url = (fetchMock.mock.calls as unknown as string[][])[0]?.[0] ?? "";
    expect(url).toContain("temperature_unit=celsius");
    expect(url).toContain("latitude=-34.61");
    expect(url).toContain("longitude=-58.37");
    expect(url).toContain("current=temperature_2m");
  });

  it("usa fahrenheit cuando la unidad es F", async () => {
    const fetchMock = mock(() =>
      Promise.resolve(makeResponse({ current: { temperature_2m: 72.5 } })),
    );
    globalThis.fetch = fetchMock as unknown as typeof globalThis.fetch;

    const result = await getTemperature(40, -74, "F");
    expect(result).toBe(72.5);

    const url = (fetchMock.mock.calls as unknown as string[][])[0]?.[0] ?? "";
    expect(url).toContain("temperature_unit=fahrenheit");
  });

  it("devuelve null cuando la respuesta no es ok", async () => {
    globalThis.fetch = mock(() =>
      Promise.resolve(makeResponse({}, false)),
    ) as unknown as typeof globalThis.fetch;

    const result = await getTemperature(0, 0, "C");
    expect(result).toBeNull();
  });

  it("devuelve null cuando current no está presente", async () => {
    globalThis.fetch = mock(() =>
      Promise.resolve(makeResponse({})),
    ) as unknown as typeof globalThis.fetch;

    const result = await getTemperature(0, 0, "C");
    expect(result).toBeNull();
  });

  it("devuelve null cuando temperature_2m no es número", async () => {
    globalThis.fetch = mock(() =>
      Promise.resolve(makeResponse({ current: { temperature_2m: null } })),
    ) as unknown as typeof globalThis.fetch;

    const result = await getTemperature(0, 0, "C");
    expect(result).toBeNull();
  });
});