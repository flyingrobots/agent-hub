/**
 * JSON codec port. Domain/core receive already-decoded values; adapters own parse/stringify.
 */
import { BoundaryError } from "../errors.ts";

export interface JsonCodecPort {
  parse(text: string): unknown;
  stringify(value: unknown, space?: number): string;
}

/** Production JSON via JSON.parse / JSON.stringify. */
export class HostJsonCodec implements JsonCodecPort {
  parse(text: string): unknown {
    try {
      return JSON.parse(text);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new BoundaryError(`invalid JSON (${msg})`);
    }
  }

  stringify(value: unknown, space?: number): string {
    return space === undefined ? JSON.stringify(value) : JSON.stringify(value, null, space);
  }
}
