import { describe, expect, it } from "vitest";
import Random from "../Random.js";

const getNumbers = (random, quantity = 1000) =>
  Array.from({ length: quantity }, () => random.next());

describe("Random", () => {
  it("gives the same sequence for the same seed", () => {
    expect(getNumbers(new Random(5))).toEqual(getNumbers(new Random(5)));
  });

  it("gives different sequences for different seeds", () => {
    expect(getNumbers(new Random(5))).not.toEqual(getNumbers(new Random(6)));
  });

  it("gives different sequences when there's no seed", () => {
    expect(getNumbers(new Random())).not.toEqual(getNumbers(new Random()));
  });

  it("gives evenly distributed numbers between 0 and 1", () => {
    const numbers = getNumbers(new Random(5), 10000);
    const average = numbers.reduce((sum, n) => sum + n, 0) / numbers.length;

    expect(numbers.every((n) => n >= 0 && n < 1)).toBe(true);
    expect(average).toBeCloseTo(0.5, 1);
  });
});
