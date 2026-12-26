import { DurableObject } from 'cloudflare:workers';

export interface QuotaConsumeResult {
  allowed: boolean;
  count: number;
  limit: number;
}

export class QuotaLimiterDO extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS quotas (
          scope_key TEXT PRIMARY KEY,
          date TEXT NOT NULL,
          count INTEGER NOT NULL
        )
      `);
    });
  }

  async consume(scopeKey: string, date: string, limit: number): Promise<QuotaConsumeResult> {
    const safeLimit = Math.max(0, Math.floor(limit));
    const rows = this.ctx.storage.sql
      .exec<{ date: string; count: number }>(
        'SELECT date, count FROM quotas WHERE scope_key = ?',
        scopeKey
      )
      .toArray();

    const existing = rows[0];
    const currentCount = existing && existing.date === date ? existing.count : 0;

    if (currentCount >= safeLimit) {
      return {
        allowed: false,
        count: currentCount,
        limit: safeLimit,
      };
    }

    const nextCount = currentCount + 1;
    this.ctx.storage.sql.exec(
      `INSERT INTO quotas (scope_key, date, count)
       VALUES (?, ?, ?)
       ON CONFLICT(scope_key) DO UPDATE SET date = excluded.date, count = excluded.count`,
      scopeKey,
      date,
      nextCount
    );

    return {
      allowed: true,
      count: nextCount,
      limit: safeLimit,
    };
  }

  async rollback(scopeKey: string, date: string): Promise<number> {
    const rows = this.ctx.storage.sql
      .exec<{ date: string; count: number }>(
        'SELECT date, count FROM quotas WHERE scope_key = ?',
        scopeKey
      )
      .toArray();

    const existing = rows[0];
    if (!existing || existing.date !== date) {
      return 0;
    }

    const nextCount = Math.max(0, existing.count - 1);
    this.ctx.storage.sql.exec(
      'UPDATE quotas SET count = ? WHERE scope_key = ? AND date = ?',
      nextCount,
      scopeKey,
      date
    );
    return nextCount;
  }

  async getCount(scopeKey: string, date: string): Promise<number> {
    const rows = this.ctx.storage.sql
      .exec<{ date: string; count: number }>(
        'SELECT date, count FROM quotas WHERE scope_key = ?',
        scopeKey
      )
      .toArray();

    const existing = rows[0];
    if (!existing || existing.date !== date) {
      return 0;
    }
    return existing.count;
  }

  async reset(scopeKey: string): Promise<void> {
    this.ctx.storage.sql.exec('DELETE FROM quotas WHERE scope_key = ?', scopeKey);
  }
}
