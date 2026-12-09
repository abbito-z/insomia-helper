import { formatTime, isAtEnd, progressOf, seekTarget, skipBy } from "./playback";

describe("skipBy", () => {
  it("moves by the given seconds, staying inside the audio", () => {
    expect(skipBy(30, 120, 15)).toBe(45);
    expect(skipBy(10, 120, -15)).toBe(0);
    expect(skipBy(110, 120, 15)).toBe(120);
  });

  it("does nothing until the length is known", () => {
    expect(skipBy(30, 0, 15)).toBeNull();
  });
});

describe("progressOf", () => {
  it("is the fraction played, kept between 0 and 1", () => {
    expect(progressOf(30, 120)).toBe(0.25);
    expect(progressOf(130, 120)).toBe(1);
    expect(progressOf(-5, 120)).toBe(0);
  });

  it("is 0 when the length isn't known yet", () => {
    expect(progressOf(10, 0)).toBe(0);
    expect(progressOf(NaN, 120)).toBe(0);
  });
});

describe("seekTarget", () => {
  it("maps a tap on the bar to a time", () => {
    expect(seekTarget(50, 200, 600)).toBe(150);
    expect(seekTarget(250, 200, 600)).toBe(600);
    expect(seekTarget(-10, 200, 600)).toBe(0);
  });

  it("does nothing before the bar or the audio length is known", () => {
    expect(seekTarget(50, 0, 600)).toBeNull();
    expect(seekTarget(50, 200, 0)).toBeNull();
  });
});

describe("formatTime", () => {
  it("shows minutes and seconds", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(5)).toBe("0:05");
    expect(formatTime(75.9)).toBe("1:15");
    expect(formatTime(659)).toBe("10:59");
  });

  it("adds hours for long audio", () => {
    expect(formatTime(3600)).toBe("1:00:00");
    expect(formatTime(3725)).toBe("1:02:05");
  });

  it("treats bad values as zero", () => {
    expect(formatTime(NaN)).toBe("0:00");
    expect(formatTime(-3)).toBe("0:00");
    expect(formatTime(Infinity)).toBe("0:00");
  });
});

describe("isAtEnd", () => {
  it("is true once the audio has finished", () => {
    expect(isAtEnd(0, 0, true)).toBe(true);
    expect(isAtEnd(119.8, 120, false)).toBe(true);
  });

  it("is false while there is audio left or the length is unknown", () => {
    expect(isAtEnd(30, 120, false)).toBe(false);
    expect(isAtEnd(0, 0, false)).toBe(false);
  });
});
