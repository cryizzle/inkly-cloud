<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import LineChart from '$lib/components/LineChart.svelte';
	import MetricCard from '$lib/components/MetricCard.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import ProgressCard from '$lib/components/ProgressCard.svelte';
	import {
		applyOperationToPageData,
		cachePageSnapshot,
		loadPageSnapshot,
		type OfflineOperationEvent
	} from '$lib/client/offline-sync';
	import type { WritingStats } from '$lib/types';

	const PAGE_SIZE = 10;

	let { data: serverData }: { data: { stats: WritingStats; sort: 'asc' | 'desc'; page: number; today: string } } = $props();
	let data = $state(untrack(() => structuredClone(serverData)));
	let editingId = $state<number | null>(null);
	let period = $state<'month' | 'all'>('month');

	$effect(() => {
		const nextData = structuredClone(serverData);
		if (navigator.onLine) {
			data = nextData;
			cachePageSnapshot('writing', nextData);
		}
	});
	const nextSort = $derived(data.sort === 'desc' ? 'asc' : 'desc');

	const filteredEntries = $derived.by(() => {
		if (period === 'all') {
			return data.stats.entries;
		}

		const latestDate = data.stats.entries.at(-1)?.date;
		if (!latestDate) {
			return [];
		}

		const latestTime = new Date(`${latestDate}T00:00:00Z`).getTime();
		const monthAgo = latestTime - 29 * 24 * 60 * 60 * 1000;

		return data.stats.entries.filter((entry) => {
			const entryTime = new Date(`${entry.date}T00:00:00Z`).getTime();
			return entryTime >= monthAgo;
		});
	});

	const wordCounts = $derived(filteredEntries.map((entry) => entry.endingWordCount));
	const diffs = $derived(filteredEntries.map((entry) => entry.diffAbs));
	const xStartLabel = $derived(filteredEntries.at(0)?.date ?? '');
	const xEndLabel = $derived(filteredEntries.at(-1)?.date ?? '');
	const sortedEntries = $derived(
		[...data.stats.entries].sort((a, b) =>
			data.sort === 'asc' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)
		)
	);
	const totalPages = $derived(Math.max(1, Math.ceil(sortedEntries.length / PAGE_SIZE)));
	const currentPage = $derived(Math.min(data.page, totalPages));
	const paginatedEntries = $derived(
		sortedEntries.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
	);

	onMount(() => {
		cachePageSnapshot('writing', data);
		loadPageSnapshot<typeof data>('writing').then((snapshot) => {
			if (snapshot && !navigator.onLine) {
				data = snapshot;
			}
		});

		const handleOperation = (event: Event) => {
			const { operation } = (event as CustomEvent<OfflineOperationEvent>).detail;
			const nextData = applyOperationToPageData('writing', data, operation);
			if (nextData !== data) {
				data = nextData;
				cachePageSnapshot('writing', data);
			}
		};

		window.addEventListener('inkly-offline-operation', handleOperation);
		return () => window.removeEventListener('inkly-offline-operation', handleOperation);
	});
</script>

<section class="stack writing-page">
	<div class="section-title">
		<h1 class="display" style="margin: 0;">Manuscript Progress</h1>
	</div>

	<section class="card" style="padding: 1.25rem;">
		<h2 id="log-progress" class="display" style="margin-top: 0;">Log progress</h2>
		<form method="POST" action="?/create" class="stack" data-offline-mutation="writing.create">
			<div class="log-progress-fields">
				<label><span class="eyebrow">Date</span><input name="date" type="date" value={data.today} required /></label>
				<label
					><span class="eyebrow">Ending word count</span><input name="endingWordCount" type="number" min="0" value={data.stats.currentEndingWordCount} required /></label
				>
				<button class="button primary" type="submit">Save entry</button>
			</div>
		</form>
	</section>

	<div class="grid three writing-summary" role="group" aria-label="Writing summary">
		<MetricCard label="Current count" value={data.stats.currentEndingWordCount.toLocaleString()} />
		<MetricCard
			label="Current streak"
			value={`${data.stats.currentStreak} ${data.stats.currentStreak === 1 ? 'day' : 'days'}`}
		/>
		<MetricCard label="Cumulative change" value={data.stats.cumulativeAbsWords.toLocaleString()} />
	</div>

	<section class="card" style="padding: 1.2rem;">
		<div class="section-title">
			<h2 class="display" style="margin: 0;">Monthly achievements</h2>
		</div>
		<ProgressCard
			title="Writing"
			current={data.stats.cycle.currentCount}
			target={data.stats.cycle.target}
			startDate={data.stats.cycle.startDate}
			endDate={data.stats.cycle.endDate}
		/>
	</section>

	<section class="card" style="padding: 1.2rem;">
		<div class="section-title">
			<h2 class="display" style="margin: 0;">Writing graphs</h2>
			<div class="button-row">
				<button class={`button ${period === 'month' ? 'primary' : 'subtle'}`} type="button" onclick={() => (period = 'month')}>
					Last month
				</button>
				<button class={`button ${period === 'all' ? 'primary' : 'subtle'}`} type="button" onclick={() => (period = 'all')}>
					All time
				</button>
			</div>
		</div>
		<div class="grid two">
			<LineChart
				values={wordCounts}
				label="Ending word count"
				yAxisLabel="Words"
				xStartLabel={xStartLabel}
				xEndLabel={xEndLabel}
			/>
		<LineChart
			values={diffs}
			label="Daily change"
			yAxisLabel="Words changed"
			xStartLabel={xStartLabel}
			xEndLabel={xEndLabel}
				color="#58724d"
				fill="rgba(88, 114, 77, 0.14)"
			/>
		</div>
	</section>

	<section class="card" style="padding: 1.25rem;">
		<div class="section-title">
			<h2 class="display" style="margin: 0;">Writing log</h2>
			<div class="muted">{sortedEntries.length} entries</div>
		</div>
		<div class="table-wrap writing-log" id="writing-log">
			<!-- svelte-ignore a11y_no_redundant_roles (Preserve table semantics when CSS changes display on phones.) -->
<table role="table" aria-label="Writing log">
				<!-- svelte-ignore a11y_no_redundant_roles (Preserve table semantics when CSS changes display on phones.) -->
<thead role="rowgroup">
					<!-- svelte-ignore a11y_no_redundant_roles (Preserve table semantics when CSS changes display on phones.) -->
<tr role="row">
						<th role="columnheader"><a href={`/writing?sort=${nextSort}&page=${currentPage}`}>Date {data.sort === 'desc' ? '↓' : '↑'}</a></th>
						<th role="columnheader" class="desktop-heading">Ending count</th>
						<th role="columnheader" class="desktop-heading">Net change</th>
						<th role="columnheader" class="desktop-heading">Streak</th>
						<th role="columnheader" class="desktop-heading">Details</th>
					</tr>
				</thead>
				<!-- svelte-ignore a11y_no_redundant_roles (Preserve table semantics when CSS changes display on phones.) -->
<tbody role="rowgroup">
					{#each paginatedEntries as entry}
						<!-- svelte-ignore a11y_no_redundant_roles (Preserve table semantics when CSS changes display on phones.) -->
<tr role="row" class="log-entry">
							<td role="cell" class="log-date">{entry.date}</td>
							<td role="cell"><span class="mobile-label">Ending count</span>{entry.endingWordCount.toLocaleString()}</td>
							<td role="cell"><span class="mobile-label">Net change</span>{entry.diff.toLocaleString()}</td>
							<td role="cell"><span class="mobile-label">Streak</span>{entry.editingStreak}</td>
							<td role="cell" class="log-details">
								<details>
									<summary aria-label={`Details for ${entry.date}`}>Details</summary>
									<div class="muted">Starting: {entry.startingWordCount?.toLocaleString() ?? '—'}</div>
									<div class="muted">Absolute change: {entry.diffAbs.toLocaleString()}</div>
									<div class="muted">Cumulative: {entry.cumulativeAbs.toLocaleString()}</div>
									<button class="button subtle" type="button" onclick={() => (editingId = editingId === entry.id ? null : entry.id)}>Edit</button>
								</details>
							</td>
						</tr>
						{#if editingId === entry.id}
							<!-- svelte-ignore a11y_no_redundant_roles (Preserve table semantics when CSS changes display on phones.) -->
<tr role="row" class="log-edit">
								<td role="cell" colspan="5" style="background: rgba(138, 90, 46, 0.05);">
									<form id={`writing-update-${entry.id}`} method="POST" action="?/update" class="stack" data-offline-mutation="writing.update">
										<input type="hidden" name="id" value={entry.id} />
										<div class="field-grid" style="align-items: end;">
											<label class="span-3"
												><span class="eyebrow">Date</span><input name="date" type="date" value={entry.date} /></label
											>
											<label class="span-4"
												><span class="eyebrow">Ending word count</span><input name="endingWordCount" type="number" value={entry.endingWordCount} /></label
											>
											<div class="span-5">
												<div class="button-row" style="justify-content: flex-end;">
													<button class="button" type="submit" form={`writing-update-${entry.id}`}>Save</button>
													<button class="button" type="submit" form={`writing-delete-${entry.id}`}>Delete entry</button>
													<button class="button subtle" type="button" onclick={() => (editingId = null)}>Close</button>
												</div>
											</div>
										</div>
									</form>
									<form id={`writing-delete-${entry.id}`} method="POST" action="?/delete" data-offline-mutation="writing.delete">
										<input type="hidden" name="id" value={entry.id} />
									</form>
								</td>
							</tr>
						{/if}
					{/each}
				</tbody>
			</table>
		</div>
		<Pagination currentPage={currentPage} totalPages={totalPages} preserve={{ sort: data.sort }} />
	</section>
</section>

<style>
	.writing-page {
		grid-template-columns: minmax(0, 1fr);
	}

	.log-progress-fields {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr) auto;
		align-items: end;
		gap: 0.75rem;
	}

	.log-progress-fields input {
		width: 100%;
		min-width: 0;
	}

	.mobile-label {
		display: none;
	}

	@media (max-width: 640px) {
		.writing-log table,
		.writing-log thead,
		.writing-log tbody,
		.writing-log tr,
		.writing-log td,
		.writing-log th {
			display: block;
			min-width: 0;
		}

		.writing-log .desktop-heading {
			display: none;
		}

		.writing-log .log-entry {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 4.5rem), 1fr));
			gap: 0.45rem 0.75rem;
			padding: 0.65rem 0.5rem;
			border-bottom: 1px solid rgba(97, 70, 35, 0.15);
		}

		.log-entry td {
			padding: 0;
			border: 0;
			overflow-wrap: anywhere;
		}

		.log-date,
		.log-details {
			grid-column: 1 / -1;
		}

		.log-date {
			font-weight: 600;
		}

		.mobile-label {
			display: block;
			font-size: 0.75rem;
			color: var(--ink-soft);
		}

		.log-edit .field-grid {
			grid-template-columns: minmax(0, 1fr);
		}

		.log-edit .field-grid > * {
			grid-column: 1 / -1;
		}

		.log-edit input {
			width: 100%;
			min-width: 0;
		}

		.log-progress-fields {
			grid-template-columns: minmax(0, 1fr);
		}

		.writing-summary {
			display: flex;
			flex-wrap: wrap;
			gap: 0.75rem 1rem;
			padding: 0.85rem;
			border: 1px solid rgba(97, 70, 35, 0.15);
			border-radius: 1rem;
			background: rgba(255, 255, 255, 0.28);
		}

		.writing-summary > :global(.card) {
			flex: 1 1 7rem;
			min-width: 0;
			padding: 0 !important;
			border: 0;
			border-radius: 0;
			background: none;
			box-shadow: none;
		}

		.writing-summary :global(.metric-value) {
			font-size: 1.35rem;
			overflow-wrap: anywhere;
		}
	}
</style>
