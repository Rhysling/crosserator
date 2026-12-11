<script lang="ts">
	import './layout.css';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	// Lets end-to-end tests wait until the page is interactive before typing; typing earlier
	// is lost when hydration sets the inputs' values.
	$effect(() => {
		document.documentElement.dataset.hydrated = '';
	});

	const navLinks = [
		{ route: '/(collection)', href: '/', label: 'Plants' },
		{ route: '/account', href: '/account', label: 'Account' },
		{ route: '/admin/users', href: '/admin/users', label: 'Users' },
		{ route: '/admin/pic-audit', href: '/admin/pic-audit', label: 'Photo audit' }
	] as const;

	const isCurrent = (href: string) =>
		href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);
</script>

<svelte:head>
	<link rel="icon" href="/favicon.ico" />
	<title>Crosserator</title>
</svelte:head>

<div class="min-h-screen bg-stone-50 text-stone-900">
	<header class="border-b border-stone-200 bg-white">
		<nav class="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
			<a href={resolve('/(collection)')} class="text-lg font-semibold text-emerald-800">
				Crosserator
			</a>
			{#if data.user}
				{#each navLinks as link (link.href)}
					<a
						href={resolve(link.route)}
						class="text-sm {isCurrent(link.href)
							? 'font-semibold text-stone-900'
							: 'text-stone-600 hover:text-stone-900'}"
						aria-current={isCurrent(link.href) ? 'page' : undefined}
					>
						{link.label}
					</a>
				{/each}
				<div class="ml-auto flex items-center gap-3 text-sm">
					<span class="text-stone-600" data-testid="current-user">{data.user.displayName}</span>
					<form method="POST" action={resolve('/logout')}>
						<button class="btn">Log out</button>
					</form>
				</div>
			{/if}
		</nav>
	</header>

	<main class="mx-auto max-w-7xl px-4 py-6">
		{@render children()}
	</main>
</div>
