import { describe, it, expect, beforeEach, afterEach, mock } from "bun:test";
import { geocode } from "../../src/api/geocoding.ts";

const buenosAiresPayload = {
  results: [
    {
      name: "Buenos Aires",
      country: "Argentina",
      latitude: -34.61315,
      longitude: -58.37723,
    },
  ],
};

function makeResponse(body: unknown, ok = true): Response {
  return {
    ok,
    json: async () => body,
  } as Response;
}

describe("geocode", () => {
  let originalFetch: typeof globalThis.fetch;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("devuelve la primera ciudad cuando hay resultados", async () => {
    const fetchMock = mock(() => Promise.resolve(makeResponse(buenosAiresPayload)));
    globalThis.fetch = fetchMock as unknown as typeof globalThis.fetch;

    const result = await geocode("Buenos Aires");

    expect(result).not.toBeNull();
    expect(result).toEqual({
      name: "Buenos Aires",
      country: "Argentina",
      latitude: -34.61315,
      longitude: -58.37723,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("construye la URL con encodeURIComponent, count=1 y language=es", async () => {
    const fetchMock = mock(() => Promise.resolve(makeResponse(buenosAiresPayload)));
    globalThis.fetch = fetchMock as unknown as typeof globalThis.fetch;

    await geocode("Cordóba 123");

    const url = (fetchMock.mock.calls as unknown as string[][])[0]?.[0] ?? "";
    expect(url).toContain("name=Cord%C3%B3ba%20123");
    expect(url).toContain("count=1");
    expect(url).toContain("language=es");
    expect(url).toContain("format=json");
    expect(url).toContain("https://geocoding-api.open-meteo.com/v1/search");
  });

  it("devuelve null cuando no hay resultados", async () => {
    globalThis.fetch = mock(() =>
      Promise.resolve(makeResponse({ results: [] })),
    ) as unknown as typeof globalThis.fetch;

    const result = await geocode("CiudadInexistenteXYZ");
    expect(result).toBeNull();
  });

  it("devuelve null cuando results no está presente", async () => {
    globalThis.fetch = mock(() =>
      Promise.resolve(makeResponse({})),
    ) as unknown as typeof globalThis.fetch;

    const result = await geocode("X");
    expect(result).toBeNull();
  });

  it("devuelve null cuando la respuesta no es ok (HTTP error)", async () => {
    globalThis.fetch = mock(() =>
      Promise.resolve(makeResponse({}, false)),
    ) as unknown as typeof globalThis.fetch;

    const result = await geocode("X");
    expect(result).toBeNull();
  });
});