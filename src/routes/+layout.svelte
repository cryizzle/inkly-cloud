<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import OfflineSyncStatus from '$lib/components/OfflineSyncStatus.svelte';

	let { children } = $props();

	const links = [
		{ href: '/', label: 'Desk', icon: 'M3 10l9-7 9 7v10H3z M9 20v-6h6v6' },
		{ href: '/rewards', label: 'Rewards', icon: 'M3 8h18v4H3z M5 12v9h14v-9 M12 8v13 M12 8H8a2.5 2.5 0 1 1 2.4-3.2L12 8zm0 0h4a2.5 2.5 0 1 0-2.4-3.2L12 8z' },
		{ href: '/writing', label: 'Writing', icon: 'M4 16l-1 5 5-1L21 7l-4-4z M14 6l4 4' },
		{ href: '/reading', label: 'Reading', icon: 'M12 5v16 M12 5C9 3 6 3 3 4v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-3-1-6-1-9 1z' }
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
			<nav aria-label="Main navigation"
				style="display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; justify-content: flex-end;"
			>
				{#each links as link}
					<a class="button subtle nav-icon" href={link.href} aria-label={link.label}
						aria-current={page.url.pathname === link.href ? 'page' : undefined}>
						<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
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
		display: inline-grid;
		place-items: center;
	}

	.nav-icon[aria-current='page'] {
		box-shadow: inset 0 0 0 1px currentColor;
	}

	.nav-tooltip {
		position: absolute;
		z-index: 2;
		top: 100%;
		right: 0;
		padding: 0.3rem 0.55rem;
		border-radius: 0.35rem;
		background: #3b291a;
		color: #fff8ea;
		font-size: 0.8rem;
		visibility: hidden;
	}

	.nav-icon:hover .nav-tooltip,
	.nav-icon:focus-visible .nav-tooltip {
		visibility: visible;
	}
</style>
