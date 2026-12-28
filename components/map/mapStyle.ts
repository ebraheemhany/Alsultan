import type { ExpressionSpecification, LayerSpecification, StyleSpecification } from "maplibre-gl";

const light = {
  land: "#f3f7f6",
  urban: "#e9f0ef",
  park: "#d5e7dc",
  water: "#a9d0d6",
  building: "#dde7e6",
  road: "#ffffff",
  roadEdge: "#cddbdc",
  motorway: "#ffffff",
  motorwayEdge: "#8fb0b5",
  rail: "#c3d1d2",
  border: "#9db4b7",
  text: "#33525a",
  strong: "#0a2a33",
  waterText: "#2f7481",
  routeEdge: "#0a2a33",
};
const dark: typeof light = {
  land: "#0b222a",
  urban: "#0e2932",
  park: "#10352f",
  water: "#0c4150",
  building: "#15353f",
  road: "#1f4651",
  roadEdge: "#0b222a",
  motorway: "#336673",
  motorwayEdge: "#0b222a",
  rail: "#24474f",
  border: "#3e6670",
  text: "#a9c2c7",
  strong: "#f1f6f6",
  waterText: "#6fb0bd",
  routeEdge: "#04151a",
};

const byZoom = (...stops: number[]): ExpressionSpecification =>
  ["interpolate", ["exponential", 1.5], ["zoom"], ...stops] as unknown as ExpressionSpecification;
const oneOf = (key: string, ...values: string[]): ExpressionSpecification => [
  "in",
  ["get", key],
  ["literal", values],
];

/** خريطة بألوان الموقع، وأسماء الأماكن بلغة العميل. البيانات من OpenStreetMap عن طريق OpenFreeMap */
export function mapStyle(isDark: boolean, locale: string): StyleSpecification {
  const c = isDark ? dark : light;
  // الأماكن اللي مالهاش اسم بلغة العميل بتظهر بالإنجليزي، وفي العربي باسمها الأصلي
  const name = [
    "coalesce",
    ["get", `name:${locale}`],
    ...(locale === "ar" ? [] : [["get", "name:en"], ["get", "name:latin"]]),
    ["get", "name"],
  ] as unknown as ExpressionSpecification;

  const base = { source: "map" } as const;
  const round = { "line-cap": "round", "line-join": "round" } as const;
  const label = (color: string) => ({
    "text-color": color,
    "text-halo-color": c.land,
    "text-halo-width": 1.6,
  });

  const road = (
    id: string,
    classes: string[],
    minzoom: number,
    width: number[],
    [fill, edge]: [string, string],
  ): LayerSpecification[] => {
    const shared = {
      ...base,
      type: "line",
      "source-layer": "transportation",
      minzoom,
      filter: oneOf("class", ...classes),
      layout: round,
    } as const;
    const edgeWidth = width.map((value, index) => (index % 2 ? value + 1.6 : value));
    return [
      { ...shared, id: `${id}-edge`, paint: { "line-color": edge, "line-width": byZoom(...edgeWidth) } },
      { ...shared, id, paint: { "line-color": fill, "line-width": byZoom(...width) } },
    ];
  };
  const roads = [
    road("street", ["minor", "service", "track"], 12, [12, 0.4, 14, 2, 18, 14], [c.road, c.roadEdge]),
    road("main-road", ["secondary", "tertiary"], 9, [9, 0.4, 12, 1.8, 14, 4, 18, 20], [c.road, c.roadEdge]),
    road("highway", ["motorway", "trunk", "primary"], 5, [5, 0.5, 9, 1.4, 12, 3, 14, 6, 18, 26], [c.motorway, c.motorwayEdge]),
  ];

  const place = (
    id: string,
    classes: string[],
    [minzoom, maxzoom]: [number, number],
    sizes: number[],
    { bold = false, color = c.text } = {},
  ): LayerSpecification => ({
    ...base,
    id,
    type: "symbol",
    "source-layer": "place",
    minzoom,
    maxzoom,
    filter: oneOf("class", ...classes),
    layout: {
      "text-field": name,
      "text-font": [bold ? "Noto Sans Bold" : "Noto Sans Regular"],
      "text-size": byZoom(...sizes),
      "text-max-width": 8,
      "text-padding": 6,
      "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
    },
    paint: label(color),
  });

  return {
    version: 8,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: {
      map: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
      route: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
    },
    layers: [
      { id: "land", type: "background", paint: { "background-color": c.land } },
      {
        ...base,
        id: "urban",
        type: "fill",
        "source-layer": "landuse",
        filter: oneOf("class", "residential", "suburb", "neighbourhood", "commercial", "industrial"),
        paint: { "fill-color": c.urban },
      },
      {
        ...base,
        id: "green",
        type: "fill",
        "source-layer": "landcover",
        filter: oneOf("class", "wood", "grass", "farmland"),
        paint: { "fill-color": c.park, "fill-opacity": 0.55 },
      },
      { ...base, id: "park", type: "fill", "source-layer": "park", paint: { "fill-color": c.park, "fill-opacity": 0.7 } },
      { ...base, id: "water", type: "fill", "source-layer": "water", paint: { "fill-color": c.water } },
      {
        ...base,
        id: "waterway",
        type: "line",
        "source-layer": "waterway",
        minzoom: 9,
        paint: { "line-color": c.water, "line-width": byZoom(9, 0.6, 14, 2.5, 18, 8) },
      },
      {
        ...base,
        id: "runway",
        type: "line",
        "source-layer": "aeroway",
        minzoom: 10,
        filter: oneOf("class", "runway", "taxiway"),
        paint: { "line-color": c.building, "line-width": byZoom(10, 1, 14, 9, 18, 60) },
      },
      {
        ...base,
        id: "building",
        type: "fill",
        "source-layer": "building",
        minzoom: 13.5,
        paint: { "fill-color": c.building, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 13.5, 0, 15, 1] },
      },
      {
        ...base,
        id: "rail",
        type: "line",
        "source-layer": "transportation",
        minzoom: 10,
        filter: oneOf("class", "rail", "transit"),
        paint: { "line-color": c.rail, "line-width": 1.2, "line-dasharray": [4, 2] },
      },
      // كل الحواف تحت كل الطرق، عشان التقاطعات تبان متصلة
      ...roads.map(([edge]) => edge),
      ...roads.map(([, fill]) => fill),
      {
        ...base,
        id: "border",
        type: "line",
        "source-layer": "boundary",
        filter: ["<=", ["get", "admin_level"], 4],
        paint: { "line-color": c.border, "line-width": 0.8, "line-dasharray": [4, 3], "line-opacity": 0.7 },
      },
      {
        id: "route-edge",
        type: "line",
        source: "route",
        layout: round,
        paint: { "line-color": c.routeEdge, "line-width": byZoom(8, 7, 14, 11, 18, 18) },
      },
      {
        id: "route",
        type: "line",
        source: "route",
        layout: round,
        paint: { "line-color": "#dcb468", "line-width": byZoom(8, 4, 14, 6.5, 18, 12) },
      },
      {
        ...base,
        id: "road-name",
        type: "symbol",
        "source-layer": "transportation_name",
        minzoom: 12.5,
        layout: {
          "symbol-placement": "line",
          "text-field": name,
          "text-font": ["Noto Sans Regular"],
          "text-size": byZoom(12.5, 10, 18, 14),
        },
        paint: label(c.text),
      },
      {
        ...base,
        id: "water-name",
        type: "symbol",
        "source-layer": "water_name",
        layout: { "text-field": name, "text-font": ["Noto Sans Italic"], "text-size": 13, "text-max-width": 6 },
        paint: { "text-color": c.waterText, "text-halo-color": c.water, "text-halo-width": 1 },
      },
      place("district-name", ["suburb", "quarter", "neighbourhood"], [11, 17], [11, 11, 16, 14]),
      place("village-name", ["village", "hamlet"], [10.5, 17], [10, 10, 16, 14]),
      {
        ...base,
        id: "airport-name",
        type: "symbol",
        "source-layer": "aerodrome_label",
        minzoom: 9.5,
        filter: ["has", "iata"],
        layout: {
          "text-field": name,
          "text-font": ["Noto Sans Bold"],
          "text-size": 12,
          "text-max-width": 8,
        },
        paint: label(c.waterText),
      },
      place("town-name", ["town"], [7.5, 15], [7, 11, 14, 16]),
      place("city-name", ["city"], [4, 14], [4, 11, 12, 20], { bold: true, color: c.strong }),
    ],
  };
}
