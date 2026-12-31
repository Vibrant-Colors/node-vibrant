import { describe, expect, it } from "vitest";
import { Swatch } from "@vibrant/color";
import { DefaultGenerator, DefaultOpts } from "@vibrant/generator-default";

describe("DefaultGenerator muted fallbacks", () => {
	it("fills the palette from a single mid-tone purple (#123)", async () => {
		const purple = new Swatch([116, 84, 148], 400);
		const palette = await DefaultGenerator([purple]);
		const {
			targetNormalLuma,
			targetDarkLuma,
			targetLightLuma,
			targetVibrantSaturation,
			targetMutesSaturation,
		} = DefaultOpts;

		expect(palette.Muted).toBe(purple);
		expect(purple.population).toBe(400);
		for (const [name, luma, saturation] of [
			["Vibrant", targetNormalLuma, targetVibrantSaturation],
			["DarkVibrant", targetDarkLuma, targetVibrantSaturation],
			["LightVibrant", targetLightLuma, targetVibrantSaturation],
			["DarkMuted", targetDarkLuma, targetMutesSaturation],
			["LightMuted", targetLightLuma, targetMutesSaturation],
		] as const) {
			const swatch = palette[name];
			expect(swatch?.population).toBe(0);
			expect(swatch?.hsl[0]).toBeCloseTo(purple.hsl[0]);
			expect(swatch?.hsl[1]).toBeCloseTo(saturation);
			expect(swatch?.hsl[2]).toBeCloseTo(luma);
		}
	});

	it("uses each band's hue without replacing real swatches", async () => {
		const dark = new Swatch([36, 48, 48], 35);
		const light = new Swatch([214, 205, 196], 5);
		const palette = await DefaultGenerator([dark, light], {
			targetVibrantSaturation: 0.7,
			targetLightLuma: 0.8,
		});

		expect(palette.DarkMuted).toBe(dark);
		expect(palette.LightMuted).toBe(light);
		expect(palette.DarkVibrant?.hsl[0]).toBeCloseTo(dark.hsl[0]);
		expect(palette.LightVibrant?.hsl[0]).toBeCloseTo(light.hsl[0]);
		expect(palette.LightVibrant?.hsl[1]).toBeCloseTo(0.7);
		expect(palette.LightVibrant?.hsl[2]).toBeCloseTo(0.8);
	});

	it("keeps a measured vibrant color ahead of any muted fallback", async () => {
		const red = new Swatch([128, 0, 0], 10);
		const purple = new Swatch([116, 84, 148], 100);
		const palette = await DefaultGenerator([purple, red]);

		expect(palette.Muted).toBe(purple);
		expect(palette.DarkVibrant).toBe(red);
		expect(palette.Vibrant?.hsl[0]).toBeCloseTo(red.hsl[0]);
	});

	it("keeps grayscale input neutral", async () => {
		const palette = await DefaultGenerator([new Swatch([128, 128, 128], 10)]);
		for (const swatch of Object.values(palette)) {
			expect(swatch?.hsl[1]).toBe(0);
		}
	});

	it("leaves an empty palette alone", async () => {
		const palette = await DefaultGenerator([]);
		expect(Object.values(palette).every((swatch) => swatch === null)).toBe(
			true,
		);
	});
});
