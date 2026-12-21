<!-- Modified by ZrinkOS on 2026-12-21: ZrinkOS mark and credit, ReCasaOS funding link removed. See NOTICE. -->
<template>
	<div class="brand-bar is-compact is-flex is-align-items-center has-text-white">
		<img alt="ZrinkOS" class="brand-mark" height="16" src="../assets/img/logo/zrinkos.svg" width="16">
		<!-- Two parts: who publishes this build and whose work it stands on.
			A footer reading "Made by IceWhale" on a fork would say the opposite. One line when
			there is room; otherwise the parts wrap, whole, and none is ever cut. -->
		<div class="brand-line">
			<span class="brand-part">Made with ❤️ by ZrinkOS and YOU!</span>
			<span class="brand-part">Built on ReCasaOS, a fork of CasaOS by IceWhale</span>
		</div>
	</div>
</template>

<script>
export default {
	name: 'brand-bar',
}
</script>

<style lang="scss" scoped>
.brand-bar {
	position: fixed;
	left: 1.25rem;
	bottom: 0.5rem;
	gap: 0.5rem;
	max-width: calc(50vw - 2rem);
}

.brand-mark {
	flex: none;
	border-radius: 4px;
}

.brand-line {
	min-width: 0;
	display: flex;
	flex-wrap: wrap;
	font-size: 0.6875rem;
	line-height: 1rem;
	color: var(--casa-on-glass-dim);
}

/* a part is never broken; the line breaks between parts, its dot staying at the end of a line */
.brand-part {
	white-space: nowrap;
}

.brand-part:not(:last-child)::after {
	content: '·';
	margin: 0 0.4em;
}

@media screen and (max-width: 480px) {
	.brand-bar {
		left: 0;
		bottom: 3rem;
		width: 100%;
		max-width: none;
		padding: 0 1rem;
		justify-content: center;
	}

	.brand-line {
		justify-content: center;
	}
}
</style>
