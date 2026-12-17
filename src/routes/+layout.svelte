<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import OfflineSyncStatus from '$lib/components/OfflineSyncStatus.svelte';

	let { children } = $props();

	const links = [
		{ href: '/', label: 'Desk' },
		{ href: '/rewards', label: 'Rewards' },
		{ href: '/writing', label: 'Writing' },
		{ href: '/reading', label: 'Reading' }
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
			<nav aria-label="Main">
				{#each links as link}
					<a class="button subtle" href={link.href} aria-current={page.url.pathname === link.href ? 'page' : undefined}>{link.label}</a>
				{/each}
			</nav>
		</header>
		<div style="padding: 1.4rem 1rem 1rem;">
			{@render children()}
		</div>
	</div>
</div>

<style>
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		align-items: center;
		justify-content: flex-end;
	}

	nav a[aria-current='page'] {
		background: var(--accent);
		border-color: var(--accent);
		color: #fff8e8;
		text-decoration: none;
	}

	@media (max-width: 600px) {
		nav {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			width: 100%;
		}

		nav a {
			min-height: 44px;
			justify-content: center;
		}
	}
</style>
