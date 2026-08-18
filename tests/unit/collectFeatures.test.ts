import { describe, it, expect } from "@jest/globals";
import { collectFeatures } from "../../src/metadata-extractor.ts";

/**
 * Stand-in for alizarin's PseudoList. Alizarin returns one entry per tile in the
 * nodegroup, in export-file order, and an entry whose tile carries no value for
 * the node has a null tileData — that is the shape these tests pin down.
 */
function pseudoList(tileData: (unknown | null)[]) {
  return {
    totalValues: tileData.length,
    getValue: (i: number) => (i < tileData.length ? { tileData: tileData[i] } : undefined),
  };
}

const point = (lng: number, lat: number) => ({
  type: "FeatureCollection",
  features: [{ type: "Feature", properties: {}, geometry: { type: "Point", coordinates: [lng, lat] } }],
});

const line = (coords: number[][]) => ({
  type: "FeatureCollection",
  features: [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: coords } }],
});

describe("collectFeatures", () => {
  it("keeps every tile's geometry, not just the first", () => {
    const collection = collectFeatures(pseudoList([point(1, 1), point(2, 2), line([[3, 3], [4, 4]])]));
    expect(collection?.features).toHaveLength(3);
    expect(collection?.features.map((f: any) => f.geometry.type)).toEqual(["Point", "Point", "LineString"]);
  });

  it("finds geometry behind a leading empty tile", () => {
    // The regression: a cardinality-1 nodegroup holding an empty tile first meant
    // getValue(0) returned null and the resource vanished from the map.
    const collection = collectFeatures(pseudoList([null, point(5, 6)]));
    expect(collection?.features).toHaveLength(1);
    expect(collection?.features[0].geometry.coordinates).toEqual([5, 6]);
  });

  it("returns null only when no tile has geometry", () => {
    expect(collectFeatures(pseudoList([null, null]))).toBeNull();
    expect(collectFeatures(pseudoList([]))).toBeNull();
  });

  it("accepts a bare geometry as well as a FeatureCollection", () => {
    const collection = collectFeatures(pseudoList([{ type: "Point", coordinates: [7, 8] }]));
    expect(collection?.features[0].geometry.coordinates).toEqual([7, 8]);
  });

  it("skips features that carry no coordinates", () => {
    const malformed = { type: "FeatureCollection", features: [{ type: "Feature", geometry: null }] };
    expect(collectFeatures(pseudoList([malformed, point(9, 9)]))?.features).toHaveLength(1);
  });
});
