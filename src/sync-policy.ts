/**
 * Named run policy for sync — replaces boolean-flag soup on SyncOptions.
 */
export class SyncRunPolicy {
  readonly skillOnly: boolean;
  readonly mcpOnly: boolean;
  readonly forceSkill: boolean;
  readonly force: boolean;
  readonly checkOnly: boolean;
  readonly explain: boolean;
  readonly dryRun: boolean;
  readonly adopt: boolean;
  readonly project: boolean;
  readonly relock: boolean;

  private constructor(init: {
    skillOnly: boolean;
    mcpOnly: boolean;
    forceSkill: boolean;
    force: boolean;
    checkOnly: boolean;
    explain: boolean;
    dryRun: boolean;
    adopt: boolean;
    project: boolean;
    relock: boolean;
  }) {
    this.skillOnly = init.skillOnly;
    this.mcpOnly = init.mcpOnly;
    this.forceSkill = init.forceSkill;
    this.force = init.force;
    this.checkOnly = init.checkOnly;
    this.explain = init.explain;
    this.dryRun = init.dryRun;
    this.adopt = init.adopt;
    this.project = init.project;
    this.relock = init.relock;
    Object.freeze(this);
  }

  /** Build from optional CLI/test flags; missing flags are false. */
  static fromFlags(flags: {
    skillOnly?: boolean;
    mcpOnly?: boolean;
    forceSkill?: boolean;
    force?: boolean;
    checkOnly?: boolean;
    explain?: boolean;
    dryRun?: boolean;
    adopt?: boolean;
    project?: boolean;
    relock?: boolean;
  }): SyncRunPolicy {
    const checkOnly = Boolean(flags.checkOnly);
    const explain = Boolean(flags.explain);
    return new SyncRunPolicy({
      skillOnly: Boolean(flags.skillOnly),
      mcpOnly: Boolean(flags.mcpOnly),
      forceSkill: Boolean(flags.forceSkill),
      force: Boolean(flags.force),
      checkOnly,
      explain,
      dryRun: Boolean(flags.dryRun || checkOnly || explain),
      adopt: Boolean(flags.adopt),
      project: Boolean(flags.project),
      relock: Boolean(flags.relock),
    });
  }

  /** Authorization flags recorded in the journal. */
  authorizationFlags(): { adopt: boolean; force: boolean; forceSkill: boolean } {
    return { adopt: this.adopt, force: this.force, forceSkill: this.forceSkill };
  }
}
