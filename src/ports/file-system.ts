/**
 * Filesystem port: sync I/O and permission checks behind a hexagon boundary.
 * Encoding (JSON/TOML parse/stringify) stays at callers that own those formats.
 */
import {
  accessSync,
  constants as fsConstants,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  realpathSync,
  renameSync,
  rmdirSync,
  statSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
  type Stats,
} from "node:fs";

export type FileKind = "file" | "directory" | "symlink" | "other";

export type FileStat = {
  kind: FileKind;
  mode: number;
  uid: number;
  gid: number;
  size: number;
};

export type AccessMode = "read" | "write" | "readwrite" | "execute";

export interface FileSystemPort {
  exists(path: string): boolean;
  /** lstat when follow is false (default); stat when follow is true. */
  stat(path: string, follow?: boolean): FileStat;
  /** True when the process can access the path with the given mode; false on denial or missing. */
  accessible(path: string, mode: AccessMode): boolean;
  readFile(path: string): string;
  writeFile(path: string, data: string, mode?: number): void;
  mkdirp(path: string): void;
  readdir(path: string): string[];
  readlink(path: string): string;
  realpath(path: string): string;
  symlink(target: string, path: string): void;
  rename(from: string, to: string): void;
  unlink(path: string): void;
  rmdir(path: string): void;
}

function kindOf(st: Stats): FileKind {
  if (st.isSymbolicLink()) return "symlink";
  if (st.isDirectory()) return "directory";
  if (st.isFile()) return "file";
  return "other";
}

function toStat(st: Stats): FileStat {
  return {
    kind: kindOf(st),
    mode: st.mode,
    uid: st.uid,
    gid: st.gid,
    size: st.size,
  };
}

function accessConst(mode: AccessMode): number {
  switch (mode) {
    case "read":
      return fsConstants.R_OK;
    case "write":
      return fsConstants.W_OK;
    case "readwrite":
      return fsConstants.R_OK | fsConstants.W_OK;
    case "execute":
      return fsConstants.X_OK;
    default: {
      const _exhaustive: never = mode;
      return _exhaustive;
    }
  }
}

/** Real filesystem adapter (Node/Bun). */
export class NodeFileSystem implements FileSystemPort {
  exists(path: string): boolean {
    return existsSync(path);
  }

  stat(path: string, follow = false): FileStat {
    return toStat(follow ? statSync(path) : lstatSync(path));
  }

  accessible(path: string, mode: AccessMode): boolean {
    try {
      accessSync(path, accessConst(mode));
      return true;
    } catch {
      return false;
    }
  }

  readFile(path: string): string {
    return readFileSync(path, "utf8");
  }

  writeFile(path: string, data: string, mode?: number): void {
    writeFileSync(path, data, mode === undefined ? undefined : { mode });
  }

  mkdirp(path: string): void {
    mkdirSync(path, { recursive: true });
  }

  readdir(path: string): string[] {
    return readdirSync(path);
  }

  readlink(path: string): string {
    return readlinkSync(path);
  }

  realpath(path: string): string {
    return realpathSync(path);
  }

  symlink(target: string, path: string): void {
    symlinkSync(target, path);
  }

  rename(from: string, to: string): void {
    renameSync(from, to);
  }

  unlink(path: string): void {
    unlinkSync(path);
  }

  rmdir(path: string): void {
    rmdirSync(path);
  }
}
