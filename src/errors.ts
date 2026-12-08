/**
 * Domain error base. Prefer specific subclasses; branch with `instanceof`, never on messages.
 */
export class WarpError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "WarpError";
    this.code = code;
  }
}

export class BoundaryError extends WarpError {
  constructor(message: string) {
    super("boundary", message);
    this.name = "BoundaryError";
  }
}

export class ConfigError extends WarpError {
  constructor(message: string) {
    super("config", message);
    this.name = "ConfigError";
  }
}

export class McpSyncError extends WarpError {
  constructor(message: string) {
    super("mcp_sync", message);
    this.name = "McpSyncError";
  }
}
