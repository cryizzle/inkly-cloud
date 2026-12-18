<script lang="ts">
	import '../app.css';
	import OfflineSyncStatus from '$lib/components/OfflineSyncStatus.svelte';

	let { children } = $props();

	const links = [
		{ href: '/', label: 'Desk', icon: 'M3 10l9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z M9 21v-8h6v8' },
		{ href: '/rewards', label: 'Rewards', icon: 'M8 3h8v6a4 4 0 0 1-8 0z M8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v7m-4 0h8' },
		{ href: '/writing', label: 'Writing', icon: 'M4 16l-1 5 5-1L21 7l-4-4z M14 6l4 4' },
		{ href: '/reading', label: 'Reading', icon: 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v14' }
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
					<a class="button subtle nav-icon" href={link.href} aria-label={link.label}>
						<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
							<path d={link.icon} />
						</svg>
						<span class="nav-tooltip" aria-hidden="true">{link.label}</span>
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
	.nav-icon {
		position: relative;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
	}
	.nav-tooltip {
		position: absolute;
		top: calc(100% + 0.35rem);
		left: 50%;
		z-index: 1;
		transform: translateX(-50%);
		padding: 0.25rem 0.5rem;
		border-radius: 0.35rem;
		background: var(--ink);
		color: var(--panel-strong);
		font-size: 0.75rem;
		white-space: nowrap;
		visibility: hidden;
		pointer-events: none;
	}
	.nav-icon:hover .nav-tooltip,
	.nav-icon:focus-visible .nav-tooltip {
		visibility: visible;
	}
</style>
