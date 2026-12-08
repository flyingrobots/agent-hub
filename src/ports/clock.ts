/**
 * Wall-clock port. Core never calls `Date.now` / `new Date` directly.
 */
export interface ClockPort {
  /** ISO-8601 UTC timestamp for ledgers and journals. */
  nowIso(): string;
  /** Epoch milliseconds for opaque op ids. */
  nowMs(): number;
}

/** Production clock. */
export class SystemClock implements ClockPort {
  nowIso(): string {
    return new Date().toISOString();
  }

  nowMs(): number {
    return Date.now();
  }
}

/** Test double with a fixed instant. */
export class FixedClock implements ClockPort {
  constructor(private readonly iso: string, private readonly ms: number) {}

  static fromIso(iso: string): FixedClock {
    const ms = Date.parse(iso);
    if (Number.isNaN(ms)) throw new Error(`FixedClock: invalid ISO timestamp ${iso}`);
    return new FixedClock(iso, ms);
  }

  nowIso(): string {
    return this.iso;
  }

  nowMs(): number {
    return this.ms;
  }
}
