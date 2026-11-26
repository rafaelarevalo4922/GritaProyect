import { describe, expect, it, beforeEach } from "vitest";
import {
  isCoastal,
  resetTsunamiCaches,
  tsunamiSectionAt,
} from "@/lib/seismic/tsunami";

describe("tsunami coastal section (22.3)", () => {
  beforeEach(() => {
    resetTsunamiCaches();
  });

  it("coastal Lima point shows NOAA-cited section", () => {
    // Near Callao / Lima coast
    const lima = { lat: -12.046, lng: -77.043 };
    const check = isCoastal(lima, 15);
    expect(check.coastal).toBe(true);

    const section = tsunamiSectionAt(lima.lat, lima.lng, {
      countryCode: "PE",
      coastalKm: 15,
      tsunamiInfoUrl: "https://www.gob.pe/indeci",
    });
    expect(section).not.toBeNull();
    expect(section!.events.length).toBeGreaterThan(0);
    expect(section!.source.doi).toContain("10.7289");
    expect(section!.source.name).toMatch(/NOAA NCEI/i);
  });

  it("inland Cochabamba does not show tsunami section", () => {
    const cbba = { lat: -17.3895, lng: -66.1568 };
    const check = isCoastal(cbba, 15);
    expect(check.coastal).toBe(false);

    const section = tsunamiSectionAt(cbba.lat, cbba.lng, {
      countryCode: "BO",
      coastalKm: 5,
      tsunamiInfoUrl: "https://www.defensacivil.gob.bo/",
    });
    expect(section).toBeNull();
  });
});
