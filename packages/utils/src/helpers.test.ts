import { describe, expect, it } from "vitest";
import {
	calculateStrokeDashoffset,
	classNames,
	getDisplayProgress,
	getProgressCircleConfig,
	isEmailAllowedByRestriction,
	uuidFormat,
	uuidParse,
} from "./helpers";

describe("utils helpers", () => {
	it("merges conditional class names and resolves Tailwind conflicts", () => {
		expect(classNames("px-2", false && "hidden", ["text-sm", "px-4"])).toBe(
			"text-sm px-4",
		);
	});

	it("formats and parses UUID strings", () => {
		const parsed = "123e4567e89b12d3a456426614174000";
		const formatted = "123e4567-e89b-12d3-a456-426614174000";

		expect(uuidFormat(parsed)).toBe(formatted);
		expect(uuidParse(formatted)).toBe(parsed);
	});

	it("calculates progress circle geometry", () => {
		const { radius, circumference } = getProgressCircleConfig();

		expect(radius).toBe(8);
		expect(circumference).toBeCloseTo(2 * Math.PI * 8);
		expect(calculateStrokeDashoffset(25, circumference)).toBeCloseTo(
			circumference * 0.75,
		);
		expect(calculateStrokeDashoffset(100, circumference)).toBeCloseTo(0);
	});

	it("prefers upload progress over processing progress", () => {
		expect(getDisplayProgress(42, 10)).toBe(42);
		expect(getDisplayProgress(undefined, 64)).toBe(64);
		expect(getDisplayProgress(0, 64)).toBe(0);
	});

	it("allows any email when no restriction entries are provided", () => {
		expect(isEmailAllowedByRestriction("person@example.com", "")).toBe(true);
		expect(isEmailAllowedByRestriction("person@example.com", " , ")).toBe(true);
	});

	it("matches restricted domains and exact email entries case-insensitively", () => {
		const restriction = "example.com, vip@cap.so";

		expect(isEmailAllowedByRestriction("Person@Example.com", restriction)).toBe(
			true,
		);
		expect(isEmailAllowedByRestriction("vip@CAP.so", restriction)).toBe(true);
		expect(isEmailAllowedByRestriction("person@other.com", restriction)).toBe(
			false,
		);
	});

	it("does not treat partial domain suffixes as allowed", () => {
		expect(
			isEmailAllowedByRestriction("person@badexample.com", "example.com"),
		).toBe(false);
	});
});
