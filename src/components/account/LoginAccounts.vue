<!-- Added by ZrinkOS on 2026-12-27: account chooser on the login pages. See NOTICE. -->
<template>
	<div class="login-accounts" role="group" :aria-label="$t('Choose an account')">
		<button v-for="account in accounts" :key="accountKey(account)" type="button" class="login-account"
			:class="{ 'is-selected': account.username === selected }"
			:aria-pressed="account.username === selected ? 'true' : 'false'" :title="account.username"
			@click="$emit('select', account.username)">
			<span class="login-account-avatar">
				<img :src="avatarOf(account)" alt="" @error="avatarFailed">
			</span>
			<span class="login-account-name">{{ account.username }}</span>
		</button>
	</div>
</template>

<script>
import { avatarUrl } from '@/views/loginAccounts'

export default {
	name: 'LoginAccounts',
	props: {
		accounts: { type: Array, required: true },
		selected: { type: String, default: '' },
	},
	emits: ['select'],
	methods: {
		accountKey(account) {
			return account.id || account.username
		},
		avatarOf(account) {
			return avatarUrl(account) || this.$asset('/img/account/default-avatar.svg')
		},
		avatarFailed(event) {
			const fallback = this.$asset('/img/account/default-avatar.svg')
			if (event?.target && event.target.getAttribute('src') !== fallback) {
				event.target.setAttribute('src', fallback)
			}
		},
	},
}
</script>

<style lang="scss" scoped>
.login-accounts {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem 0.75rem;
	justify-content: flex-start;
}

.login-account {
	display: flex;
	flex: 0 0 auto;
	flex-direction: column;
	align-items: center;
	gap: 0.35rem;
	width: 5.25rem;
	padding: 0.4rem 0.25rem;
	font: inherit;
	color: var(--casa-text);
	cursor: pointer;
	background: transparent;
	border: 1px solid transparent;
	border-radius: 0.75rem;
	transition: background-color 0.15s, border-color 0.15s;

	&:hover {
		background: var(--casa-hover);
	}

	&:focus-visible {
		outline: 2px solid var(--casa-accent);
		outline-offset: 2px;
	}

	&.is-selected {
		background: var(--casa-hover);
		border-color: var(--login-accent, var(--casa-accent));
	}
}

.login-account-avatar {
	display: block;
	width: 3.5rem;
	height: 3.5rem;
	overflow: hidden;
	background: var(--casa-surface-sunken);
	border: 2px solid transparent;
	border-radius: 50%;

	.is-selected & {
		border-color: var(--login-accent, var(--casa-accent));
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
}

.login-account-name {
	max-width: 100%;
	overflow: hidden;
	font-size: 0.8rem;
	line-height: 1.2;
	text-overflow: ellipsis;
	white-space: nowrap;
}
</style>
