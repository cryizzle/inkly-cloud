<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import LineChart from '$lib/components/LineChart.svelte';
	import MetricCard from '$lib/components/MetricCard.svelte';
	import ProgressCard from '$lib/components/ProgressCard.svelte';
	import { cachePageSnapshot, loadPageSnapshot } from '$lib/client/offline-sync';
	import type { DashboardSummary } from '$lib/types';

	let { data: serverData }: { data: { summary: DashboardSummary } } = $props();
	let data = $state(untrack(() => structuredClone(serverData)));
	let period = $state<'month' | 'all'>('month');

	$effect(() => {
		const nextData = structuredClone(serverData);
		if (navigator.onLine) {
			data = nextData;
			cachePageSnapshot('dashboard', nextData);
		}
	});

	const filteredWritingEntries = $derived.by(() => {
		if (period === 'all') {
			return data.summary.writing.entries;
		}

		const latestDate = data.summary.writing.entries.at(-1)?.date;
		if (!latestDate) {
			return [];
		}

		const latestTime = new Date(`${latestDate}T00:00:00Z`).getTime();
		const monthAgo = latestTime - 29 * 24 * 60 * 60 * 1000;

		return data.summary.writing.entries.filter((entry) => {
			const entryTime = new Date(`${entry.date}T00:00:00Z`).getTime();
			return entryTime >= monthAgo;
		});
	});

	const writingCounts = $derived(filteredWritingEntries.map((entry) => entry.endingWordCount));
	const writingDiffs = $derived(filteredWritingEntries.map((entry) => entry.diff));
	const xStartLabel = $derived(filteredWritingEntries.at(0)?.date ?? '');
	const xEndLabel = $derived(filteredWritingEntries.at(-1)?.date ?? '');

	onMount(() => {
		cachePageSnapshot('dashboard', data);
		loadPageSnapshot<typeof data>('dashboard').then((snapshot) => {
			if (snapshot && !navigator.onLine) {
				data = snapshot;
			}
		});
	});
	let dashboard: HTMLElement;
	function jump(index: number) {
		const panel = dashboard.children[index];
		dashboard.scrollBy({ left: panel.getBoundingClientRect().left - dashboard.getBoundingClientRect().left });
	}
</script>

<nav class="jump" aria-label="Dashboard sections">
	<button type="button" onclick={() => jump(0)}>Overview</button>
	<button type="button" onclick={() => jump(1)}>Goals</button>
	<button type="button" onclick={() => jump(2)}>Graphs</button>
	<button type="button" onclick={() => jump(3)}>Rewards</button>
</nav>
<section bind:this={dashboard} class="dashboard" aria-label="Dashboard">
	<div id="overview" class="grid four">
		<MetricCard
			label="Current Word Count"
			value={data.summary.writing.currentEndingWordCount.toLocaleString()}
			detail={`${data.summary.writing.totalEditingDays} logged writing days`}
		/>
		<MetricCard
			label="Editing Streak"
			value={`${data.summary.writing.currentStreak} ${data.summary.writing.currentStreak === 1 ? 'day' : 'days'}`}
			detail={`${data.summary.writing.cumulativeAbsWords.toLocaleString()} cumulative words changed`}
		/>
		<MetricCard
			label="Completed Books"
			value={String(data.summary.reading.completedBooks)}
			detail={`${data.summary.reading.entries.filter((entry) => entry.verifiedComp).length} verified comps`}
		/>
		<MetricCard
			label="Rewards Earned"
			value={`EUR ${data.summary.rewards.totalEarnedValue.toLocaleString()}`}
			detail={`${data.summary.rewards.completedMilestones} milestones completed`}
		/>
	</div>

	<section id="goals" class="card" style="padding: 1.2rem;">
		<div class="section-title">
			<h2 class="display" style="margin: 0;">Monthly achievements</h2>
		</div>
		<div class="grid two">
			<ProgressCard
				title="Writing"
				current={data.summary.writing.cycle.currentCount}
				target={data.summary.writing.cycle.target}
				startDate={data.summary.writing.cycle.startDate}
				endDate={data.summary.writing.cycle.endDate}
			/>
			<ProgressCard
				title="Reading"
				current={data.summary.reading.currentReadingCycle.currentCount}
				target={data.summary.reading.currentReadingCycle.target}
				startDate={data.summary.reading.currentReadingCycle.startDate}
				endDate={data.summary.reading.currentReadingCycle.endDate}
			/>
		</div>
	</section>

	<section id="graphs" class="card" style="padding: 1.2rem;">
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
				values={writingCounts}
				color="#C62828"
				fill="rgba(198, 40, 40, 0.17)"
				label="Word count"
				xStartLabel={xStartLabel}
				xEndLabel={xEndLabel}
			/>
			<LineChart
				values={writingDiffs}
				label="Daily word change"
				signedDates={filteredWritingEntries.map((entry) => entry.date)}
				xStartLabel={xStartLabel}
				xEndLabel={xEndLabel}
				color="#477C78"
				fill="rgba(71, 124, 120, 0.14)"
			/>
		</div>
	</section>

	<section id="history" class="card" style="padding: 1.2rem;">
		<div class="section-title">
			<h2 class="display" style="margin: 0;">Recent reward completions</h2>
		</div>
		{#if data.summary.rewards.recentCompletions.length}
			<div class="table-wrap">
				<table>
					<thead>
						<tr>
							<th>Milestone</th>
							<th>Reward</th>
							<th>Date</th>
						</tr>
					</thead>
					<tbody>
				{#each data.summary.rewards.recentCompletions as completion}
						<tr>
							<td>{completion.milestoneTitle}</td>
							<td>{completion.rewardEur === null ? '-' : `EUR ${completion.rewardEur}`}</td>
							<td>{completion.completedAt}</td>
						</tr>
				{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<div class="empty-state">No reward completions yet.</div>
		{/if}
	</section>
</section>

<style>
	.jump { display: flex; flex-wrap: wrap; gap: 0.5rem 1rem; margin-bottom: 1rem; font: 0.9rem var(--font-ui); }
	.jump button { border: 0; background: none; color: inherit; font: inherit; cursor: pointer; padding-inline: 0; padding-block: 0.4rem; text-decoration: underline; text-underline-offset: 4px; }
	.dashboard { display: flex; gap: 1rem; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 1rem; align-items: start; }
	.dashboard > * { flex: 0 0 95%; min-width: 0; scroll-snap-align: start; box-sizing: border-box; }
	.dashboard > :last-child { flex-basis: 100%; }
	.dashboard .four { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	@media (max-width: 600px) {
		.dashboard > * { flex-basis: 100%; }
		.dashboard .four { grid-template-columns: 1fr; }
		.dashboard .section-title { flex-wrap: wrap; }
	}
</style>
