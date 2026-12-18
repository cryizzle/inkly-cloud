<script lang="ts">
	import '../app.css';
	import OfflineSyncStatus from '$lib/components/OfflineSyncStatus.svelte';

	let { children } = $props();

	const links = [
		{ href: '/', label: 'Desk', icon: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z' },
		{ href: '/rewards', label: 'Rewards', icon: 'M3 8h18v4H3z M5 12v9h14v-9 M12 8v13 M12 8C2 8 5 -3 12 8C19 -3 22 8 12 8' },
		{ href: '/writing', label: 'Writing', icon: 'M3 21l5-1L21 7l-4-4L4 16z M14 6l4 4' },
		{ href: '/reading', label: 'Reading', icon: 'M12 6Q7 3 2 5v14q5-2 10 1q5-3 10-1V5q-5-2-10 1v14' }
	];
</script>

<svelte:head>
	<link rel="icon" type="image/png" href="/favicon.png" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<link rel="manifest" href="/manifest.webmanifest" />
	<meta name="theme-color" content="#f7edcf" />
	<title>ink.ly</title>
</svelte:head>

<div class="app-shell">
	<OfflineSyncStatus />
	<div class="paper" style="padding: 1.2rem; overflow: hidden;">
		<header
			style="display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 0.8rem 1rem 1.3rem; border-bottom: 1px solid rgba(97, 70, 35, 0.1); flex-wrap: wrap;"
		>
			<div>
				<div class="eyebrow">A Writer's Desk</div>
				<a class="display" href="/" style="font-size: clamp(2rem, 4vw, 3.4rem);">ink.ly</a>
			</div>
			<nav
				style="display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; justify-content: flex-end;"
			>
				{#each links as link}
					<a class="button subtle icon-link" href={link.href} aria-label={link.label}>
						<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={link.icon} /></svg>
						<span aria-hidden="true">{link.label}</span>
					</a>
				{/each}
			</nav>
		</header>
		<div style="padding: 1.4rem 1rem 1rem;">
			{@render children()}
		</div>
	</div>
</div>

<style>
	.icon-link { position: relative; display: grid; place-items: center; width: 40px; height: 40px; padding: 0; }
	.icon-link span { display: none; position: absolute; top: calc(100% + 4px); z-index: 5; background: var(--ink); color: white; font: 0.8rem var(--font-ui); padding: 4px 8px; border-radius: 6px; pointer-events: none; }
	.icon-link:hover span, .icon-link:focus-visible span { display: block; }
</style>
