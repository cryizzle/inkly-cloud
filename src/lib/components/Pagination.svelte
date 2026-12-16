<script lang="ts">
	let {
		currentPage,
		totalPages,
		paramName = 'page',
		preserve = {}
	}: {
		currentPage: number;
		totalPages: number;
		paramName?: string;
		preserve?: Record<string, string>;
	} = $props();

	function hrefFor(page: number) {
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(preserve)) {
			if (value) {
				params.set(key, value);
			}
		}
		params.set(paramName, String(page));
		return `?${params.toString()}`;
	}

	const pages = $derived(
		[...new Set([1, currentPage - 1, currentPage, currentPage + 1, totalPages])]
			.filter((page) => page >= 1 && page <= totalPages)
			.sort((a, b) => a - b)
	);
</script>

{#if totalPages > 1}
	<nav class="pagination" aria-label="Pagination">
		<div class="muted">Page {currentPage} of {totalPages}</div>
		<div class="button-row">
			{#if currentPage > 1}
				<a class="button subtle" href={hrefFor(currentPage - 1)}>Previous</a>
			{/if}
			{#each pages as page, index (page)}
				{#if index > 0 && page - pages[index - 1] > 1}
					<span class="page-gap" aria-hidden="true">…</span>
				{/if}
				<a class={`button page-number ${page === currentPage ? 'primary' : 'subtle'}`} href={hrefFor(page)} aria-current={page === currentPage ? "page" : undefined}>{page}</a>
			{/each}
			{#if currentPage < totalPages}
				<a class="button subtle" href={hrefFor(currentPage + 1)}>Next</a>
			{/if}
		</div>
	</nav>
{/if}
