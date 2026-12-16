<script lang="ts">
	import '../app.css';
	import OfflineSyncStatus from '$lib/components/OfflineSyncStatus.svelte';

	let { children } = $props();

	const links = [
		{ href: '/', label: 'Desk', icon: 'M3 10l9-7 9 7v10H3z M9 20v-6h6v6' },
		{ href: '/rewards', label: 'Rewards', icon: 'M8 3h8v6a4 4 0 0 1-8 0z M8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v7m-4 0h8' },
		{ href: '/writing', label: 'Writing', icon: 'M4 20l4-1L20 7l-3-3L5 16z M14 7l3 3' },
		{ href: '/reading', label: 'Reading', icon: 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14' }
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
	<div class="paper app-paper" style="overflow: hidden;">
		<header
			style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(97, 70, 35, 0.1); flex-wrap: wrap;"
		>
			<div>
				<div class="eyebrow">A Writer's Desk</div>
				<a class="display" href="/" style="font-size: clamp(2rem, 4vw, 3.4rem);">ink.ly</a>
			</div>
			<nav
				style="display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end;"
			>
				{#each links as link}
					<a class="button subtle nav-link" href={link.href} aria-label={link.label}>
						<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={link.icon} /></svg>
						<span>{link.label}</span>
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
	.app-paper {
		padding: 1.2rem;
	}

	header {
		padding: 0.8rem 1rem 1.3rem;
		gap: 1rem;
	}

	nav {
		gap: 0.6rem;
	}

	.nav-link svg {
		display: none;
	}

	@media (max-width: 720px) {
		.app-paper {
			padding-inline: 0.8rem;
		}

		header {
			padding-inline: 0;
			column-gap: 0.5rem;
		}

		nav {
			gap: 0.2rem;
		}

		.nav-link {
			width: 44px;
			height: 44px;
			padding: 0;
		}

		.nav-link svg {
			display: block;
		}

		.nav-link span {
			display: none;
		}
	}

	@media (max-width: 389px) {
		header .eyebrow {
			max-width: 4.2rem;
			font-size: 0.55rem;
			letter-spacing: 0.04em;
		}
	}
</style>
