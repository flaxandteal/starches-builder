import { describe, it, expect } from "@jest/globals";
import { bboxOfGeometry } from "../../src/locations.ts";

const collection = (...geometries: unknown[]) => JSON.stringify({
  type: "FeatureCollection",
  features: geometries.map(geometry => ({ type: "Feature", properties: {}, geometry })),
});

describe("bboxOfGeometry", () => {
  it("spans every tile, so the viewport query holds the resource wherever you look", () => {
    const geometry = collection(
      { type: "Point", coordinates: [172.687, -43.605] },
      { type: "Point", coordinates: [172.715, -43.593] },
      { type: "LineString", coordinates: [[172.695, -43.612], [172.718, -43.598]] },
      { type: "Polygon", coordinates: [[[172.672, -43.618], [172.684, -43.618], [172.684, -43.609], [172.672, -43.618]]] },
    );
    expect(bboxOfGeometry(geometry, "test")).toEqual([172.672, -43.618, 172.718, -43.593]);
  });

  it("returns undefined without usable coordinates", () => {
    expect(bboxOfGeometry(undefined, "test")).toBeUndefined();
    expect(bboxOfGeometry(collection(), "test")).toBeUndefined();
  });
});
