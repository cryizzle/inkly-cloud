import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetDbForTests } from './db';

let directory: string;

beforeEach(() => {
	directory = mkdtempSync(join(tmpdir(), 'inkly-test-'));
	vi.stubEnv('INKLY_DATA_DIR', directory);
	vi.stubEnv('INKLY_RESOURCES_DIR', fileURLToPath(new URL('../../../resources', import.meta.url)));
});

afterEach(() => {
	resetDbForTests();
	vi.unstubAllEnvs();
	rmSync(directory, { recursive: true, force: true });
});

describe('database initialization', () => {
	it('seeds only once when the database is empty', async () => {
		const seedModule = await import('./seed');
		const dataModule = await import('./data');
		await seedModule.initializeSchemaAndSeed();
		const firstCount = dataModule.listRewardMilestones().length;
		await seedModule.initializeSchemaAndSeed();
		expect(firstCount).toBeGreaterThan(0);
		expect(dataModule.listRewardMilestones()).toHaveLength(firstCount);
	});
});
