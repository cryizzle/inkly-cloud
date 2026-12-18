<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import OfflineSyncStatus from '$lib/components/OfflineSyncStatus.svelte';

	let { children } = $props();

	const links = [
        { href: '/', label: 'Desk', icon: 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z' },
        { href: '/rewards', label: 'Rewards', icon: 'M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 2v6m-5 1h10' },
        { href: '/writing', label: 'Writing', icon: 'M3 21l5-1L21 7l-4-4L4 16ZM14 6l4 4' },
        { href: '/reading', label: 'Reading', icon: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14' }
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
                    <a class="button subtle" href={link.href} aria-label={link.label} aria-current={page.url.pathname === link.href ? 'page' : undefined}>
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
 nav a.button { position: relative; width: 2.5rem; height: 2.5rem; padding: 0; }
 nav a.button[aria-current], nav a.button:hover, nav a.button:focus-visible { background: #81512b; color: #fff8e8; }
 nav span { position: absolute; top: calc(100% + 6px); z-index: 5; visibility: hidden; pointer-events: none; background: #402d1e; color: #fff8e8; padding: .3rem .55rem; border-radius: .4rem; font-size: .8rem; }
 nav a:hover span, nav a:focus-visible span { visibility: visible; }
</style>
