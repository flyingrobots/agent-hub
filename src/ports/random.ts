/**
 * Entropy port. Core never calls `crypto.randomBytes` / `Math.random` directly.
 */
import { randomBytes as nodeRandomBytes } from "node:crypto";

export interface RandomPort {
  /** Cryptographic random bytes of the requested length. */
  bytes(length: number): Uint8Array;
}

/** Production entropy via node:crypto. */
export class NodeRandom implements RandomPort {
  bytes(length: number): Uint8Array {
    return nodeRandomBytes(length);
  }
}

/** Deterministic test double. */
export class SequenceRandom implements RandomPort {
  private offset = 0;

  constructor(private readonly sequence: Uint8Array) {}

  bytes(length: number): Uint8Array {
    const out = new Uint8Array(length);
    for (let i = 0; i < length; i += 1) {
      out[i] = this.sequence[(this.offset + i) % this.sequence.length] ?? 0;
    }
    this.offset += length;
    return out;
  }
}

/** Hex string for opaque op ids (two hex chars per byte). */
export function randomHex(random: RandomPort, byteLength: number): string {
  const buf = random.bytes(byteLength);
  let hex = "";
  for (let i = 0; i < buf.length; i += 1) {
    hex += (buf[i] ?? 0).toString(16).padStart(2, "0");
  }
  return hex;
}
