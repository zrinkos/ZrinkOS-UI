<!-- Added by ZrinkOS on 2026-12-21: the profile chosen at first boot, changeable from the settings. See NOTICE. -->
<template>
	<div class="is-flex is-align-items-center _row _box" :class="{ 'is-out': out }">
		<div class="is-flex is-align-items-center is-flex-grow-1 _is-normal">
			<b-icon class="mr-1 ml-2" custom-size="is-size-5" icon="account-cog-outline" size="is-20" />
			{{ $t("Profile") }}
		</div>
		<div>
			<b-field>
				<b-select :disabled="saving" :model-value="profile" class="set-select" data-profile-select size="is-small"
					@update:model-value="choose">
					<option v-for="choice in choices" :key="choice.value" :value="choice.value">
						{{ $t(choice.label) }}
					</option>
				</b-select>
			</b-field>
		</div>
	</div>
</template>

<script>
import escape from 'lodash/escape'
import { saveAccountProfile } from '@/profile'

const CHOICES = [
	{ value: 'simple', label: 'Simple' },
	{ value: 'pro', label: 'Pro' },
	{ value: 'diy', label: 'DIY' },
]

export default {
	name: 'ProfileRow',
	props: {
		out: { type: Boolean, default: false }, // hidden while a search of the settings does not match it (settings/search.js: profile)
	},
	data() {
		return { saving: false, choices: CHOICES }
	},
	computed: {
		// the account's profile, cached in the store before the box answers
		profile() {
			return this.$store?.state?.profile || 'simple'
		},
	},
	methods: {
		async choose(value) {
			if (this.saving || value === this.profile)
				return
			this.saving = true
			try {
				await saveAccountProfile(this.$api, this.$store, value)
			} catch (err) {
				this.$buefy.toast.open({
					message: escape(err?.response?.data?.message || this.$t('Could not save your profile. Try again.')),
					type: 'is-danger',
					position: 'is-top',
					duration: 5000,
				})
			} finally {
				this.saving = false
			}
		},
	},
}
</script>
