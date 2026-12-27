<!--
  * @LastEditors: zhanghengxin ezreal.zhang@icewhale.org
  * @LastEditTime: 2022/12/1 下午8:02
  * @FilePath: /CasaOS-UI/src/views/Welcome.vue
  * @Description:
  *
  * Copyright (c) 2022 by IceWhale, All Rights Reserved.
  -->

<!-- Modified by ZrinkOS on 2026-12-20, 2026-12-21 and 2026-12-27: ZrinkOS branding, the first-boot profile step, the ZrinkOS first-steps link and remembering the first account for the login chooser. See NOTICE. -->

<template>
	<div id="login-page" class="is-flex is-justify-content-center is-align-items-center">
		<div v-if="!isLoading" v-animate-css="initAni" :class="`step${step}`" class="login-panel">

			<div v-if="step == 1" class="has-text-centered">
				<div v-animate-css="s1Ani" class=" is-flex is-justify-content-center">
					<b-image :src="$asset('/img/logo/zrinkos.svg')" alt="ZrinkOS" class="is-128x128 mb-4"></b-image>
				</div>

				<h2 v-animate-css="s2Ani" class="title is-2 mb-5 has-text-centered __attached_title">{{
					$t('Welcome to ZrinkOS')
				}}</h2>
				<!-- the core creates the first account only on the machine ([app] FirstAdmin = local) -->
				<h2 v-if="$store.state.firstAdmin === 'local'" v-animate-css="s3Ani" class="subtitle has-text-centered __attached_sub_title">{{
					$t('The first account is created on the device running ZrinkOS. Once it exists, reload this page to sign in.')
				}}</h2>
				<template v-else>
					<h2 v-animate-css="s3Ani" class="subtitle  has-text-centered __attached_sub_title">{{
						$t(`Let's create your initial account`)
					}}</h2>
					<b-button v-animate-css="s4Ani" class="mt-2" rounded type="is-primary" @click="goToStep(2)">{{
						$t(`Go →`)
					}}
					</b-button>
				</template>
				<!-- whoever makes the first account: the ZrinkOS README, on a tab of its own -->
				<p v-animate-css="s4Ani" class="mt-5 is-size-7">
					<a href="https://github.com/FRANORDE/ZrinkOS#readme" rel="noopener noreferrer" target="_blank">{{ $t('New here? Read the first steps') }}</a>
				</p>
			</div>

			<div v-if="step == 2">
				<h2 class="title is-3  has-text-centered">{{ $t('Create Account') }}</h2>
				<div class="is-flex is-justify-content-center ">
					<div class="has-text-centered">
						<b-image :src="$asset('/img/account/default-avatar.svg')" class="is-128x128"
							rounded></b-image>
					</div>
				</div>
				<VeeForm v-slot="{ handleSubmit }" as="span">
					<VeeField v-slot="{ errors, meta }" :model-value="username" name="User" rules="required">
						<b-field :label="$t('Username')" :message="errors"
							:type="{ 'is-danger': errors[0], 'is-success': meta.valid }">
							<b-input v-model="username" type="text"
								@keyup.enter="handleSubmit(register)"></b-input>
						</b-field>
					</VeeField>
					<VeeField v-slot="{ errors, meta }" :model-value="password" name="password"
						rules="required|min:5">
						<b-field :label="$t('Password')" :message="errors"
							:type="{ 'is-danger': errors[0], 'is-success': meta.valid }"
							class="mt-4">
							<b-input v-model="password" password-reveal type="password"
								@keyup.enter="handleSubmit(register)"></b-input>
						</b-field>
					</VeeField>
					<VeeField v-slot="{ errors, meta }" :model-value="confirmation" name="Password Confirmation"
						rules="required|confirmed:@password">
						<b-field :label="$t('Confirm Password')" :message="errors"
							:type="{ 'is-danger': errors[0], 'is-success': meta.valid }" class="mt-4">
							<b-input v-model="confirmation" password-reveal type="password"
								@keyup.enter="handleSubmit(register)"></b-input>
						</b-field>
					</VeeField>
					<b-button class="mt-5" expanded rounded type="is-primary" @click="handleSubmit(register)">
						{{ $t('Create') }}
					</b-button>
				</VeeForm>
			</div>

			<div v-if="step == 3">
				<h2 class="title is-3 has-text-centered">{{ $t('Choose your profile') }}</h2>
				<p class="has-text-centered __attached_sub_title mb-5">{{ $t('You can change this later.') }}</p>
				<div>
					<button v-for="item in profiles" :key="item.id" type="button"
						class="profile-option" :class="{ 'is-selected': profile === item.id }"
						:aria-pressed="profile === item.id ? 'true' : 'false'"
						@click="profile = item.id">
						<b-icon :icon="item.icon" class="profile-icon" />
						<span class="profile-copy">
							<span class="profile-name">{{ $t(item.name) }}</span>
							<span class="profile-detail">{{ $t(item.detail) }}</span>
						</span>
						<b-icon v-if="profile === item.id" class="profile-check" icon="check-circle" />
					</button>
				</div>
				<b-button class="mt-5" expanded rounded type="is-primary"
					:disabled="!profile || isSavingProfile" :loading="isSavingProfile"
					@click="saveProfile">
					{{ $t('Continue') }}
				</b-button>
			</div>

			<div v-if="step == 4" class="has-text-centered ">
				<h2 class="title is-3  has-text-centered">{{ $t('All things done!') }}</h2>
				<div class="is-flex is-align-items-center is-justify-content-center">
					<lottie-animation :animation-data="doneAnimation" :auto-play="true" :loop="false"
						class="animation" @complete="complete"></lottie-animation>
				</div>
			</div>
		</div>
	</div>
</template>

<script>
import escape from 'lodash/escape'
import LottieAnimation from 'lottie-web-vue'
import { Field as VeeField, Form as VeeForm } from 'vee-validate'
import { markRaw } from 'vue'
import doneAnimation from '@/assets/ani/done.json'
import smoothReflow from '@/mixins/smoothReflow'
import { saveAccountProfile } from '@/profile'
import { rememberAccount } from '@/views/loginAccounts'

export default {

	name: 'welcome-page',
	components: {
		VeeField,
		VeeForm,
		LottieAnimation,
	},
	mixins: [smoothReflow],
	data() {
		return {
			// markRaw: lottie writes into the data it is given
			doneAnimation: markRaw(doneAnimation),
			step: 1,
			username: '',
			password: '',
			confirmation: '',
			// the profile picked in step 3, '' until one is picked
			profile: '',
			profiles: [
				{
					id: 'simple',
					icon: 'view-dashboard-outline',
					name: 'Simple',
					detail: 'Dashboard and app tiles, with the App Store first.',
				},
				{
					id: 'pro',
					icon: 'harddisk',
					name: 'Pro',
					detail: 'Storage first: the storage card and Files ahead of the rest.',
				},
				{
					id: 'diy',
					icon: 'wrench-outline',
					name: 'DIY',
					detail: 'A blank dashboard: home cards hidden until you turn them on.',
				},
			],
			isSavingProfile: false,
			isLoading: true,
			isLogin: false,
			message: '',
			notificationShow: false,
			initAni: {
				classes: 'zoomIn',
				delay: 1000,
				duration: 700,
			},
			s1Ani: {
				classes: 'fadeInUp',
				delay: 1300,
				duration: 700,
			},
			s2Ani: {
				classes: 'fadeInUp',
				delay: 1700,
				duration: 700,
			},
			s3Ani: {
				classes: 'fadeInUp',
				delay: 1900,
				duration: 700,
			},
			s4Ani: {
				classes: 'fadeIn',
				delay: 2500,
				duration: 700,
			},
		}
	},

	mounted() {
		this.$smoothReflow({
			el: '.login-panel',
			property: ['height', 'width'],
		})
		this.isLoading = false
	},

	methods: {
		/**
		 * @description: register
		 * @return {*}
		 */
		register() {
			const initKey = this.$store.state.initKey
			return this.$api.users.register(this.username, this.password, initKey).then((res) => {
				if (res.data.success == 200) {
					// the profile step needs the session open
					return this.login().then(() => {
						this.goToStep(3)
					})
				}
			}).catch((err) => {
				this.$buefy.toast.open({
					message: escape(err?.response?.data?.message || this.$t('Try again')),
					type: 'is-danger',
					position: 'is-top',
					duration: 5000,
					queue: false,
				})
			})
		},

		/**
		 * @description: save the chosen first-boot profile and its default app order
		 * @return {Promise<void>}
		 */
		async saveProfile() {
			if (!this.profile || this.isSavingProfile) {
				return
			}
			this.isSavingProfile = true
			try {
				await saveAccountProfile(this.$api, this.$store, this.profile)
				this.goToStep(4)
			} catch (err) {
				this.$buefy.toast.open({
					message: escape(err?.response?.data?.message || this.$t('Could not save your profile. Try again.')),
					type: 'is-danger',
					position: 'is-top',
					duration: 5000,
					queue: false,
				})
			} finally {
				this.isSavingProfile = false
			}
		},

		/**
		 * @description: login
		 * @return {*}
		 */
		async login() {
			const userRes = await this.$api.users.login(this.username, this.password)
			if (userRes.data.success == 200) {
				localStorage.setItem('access_token', userRes.data.data.token.access_token)
				localStorage.setItem('refresh_token', userRes.data.data.token.refresh_token)
				localStorage.setItem('expires_at', userRes.data.data.token.expires_at)
				localStorage.setItem('user', JSON.stringify(userRes.data.data.user))
				rememberAccount(userRes.data.data.user)

				this.$store.commit('SET_NEED_INITIALIZATION', false)
				this.$store.commit('SET_INIT_KEY', '')
				this.$store.commit('SET_USER', userRes.data.data.user)
				this.$store.commit('SET_ACCESS_TOKEN', userRes.data.data.token.access_token)
				this.$store.commit('SET_REFRESH_TOKEN', userRes.data.data.token.refresh_token)

				// no version fetch here either: nothing reads that key, and awaiting it
				// between storing the session and finishing put a first install one
				// failed request away from stopping half-done
				sessionStorage.setItem('fromWelcome', true)
				this.isLogin = true
			} else {
				this.isLogin = false
				this.message = this.$t('Username or Password error!')
				this.notificationShow = true
			}
		},
		goToStep(step) {
			this.step = step
		},
		complete() {
			if (this.isLogin) {
				this.$router.push('/')
			} else {
				this.$router.push('/login')
			}
		},
	},
}
</script>

<style lang="scss">
.animation {
	width: 120px;
	height: 120px;
}

#login-page {
	height: calc(100% - 5.5rem);
	position: relative;
	z-index: 500;

	// the card of the windows and of the beta sign-in page, on the wallpaper
	.login-panel {
		text-align: left;
		color: var(--casa-text);
		background: var(--casa-surface);
		border: 1px solid var(--casa-border-faint);
		border-radius: 14px;
		box-shadow: 0 16px 48px rgb(0 0 0 / 18%);
		padding: 1.75rem 2rem;

		.label {
			color: var(--casa-text);
		}

		.input {
			background: var(--casa-surface);
		}

		// a refused field keeps its red frame; a valid one gets no green frame, as before (it has its tick)
		.input:not(.is-danger) {
			border-color: var(--casa-border-strong);
		}

		&.step1 {
			padding: 2.5rem 3.5rem;
		}

		&.step2 {
			width: 32rem;
		}

		&.step3 {
			width: 38rem;
		}

		&.step4 {
			padding: 2.5rem 4.5rem;
		}
	}

	.profile-option {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		width: 100%;
		padding: 0.85rem 1rem;
		border: 1px solid var(--casa-border-strong);
		border-radius: 10px;
		appearance: none;
		background: transparent;
		color: var(--casa-text);
		font: inherit;
		text-align: left;
		cursor: pointer;
		transition: background-color 0.15s, border-color 0.15s;

		& + .profile-option {
			margin-top: 0.6rem;
		}

		&:hover {
			background: var(--casa-hover);
		}

		&:focus-visible {
			outline: 2px solid var(--casa-focus-ring);
			outline-offset: 2px;
		}

		&.is-selected {
			border-color: var(--casa-text-secondary);
			background: var(--casa-primary-tint);
		}
	}

	.profile-icon,
	.profile-check {
		flex-shrink: 0;
	}

	.profile-copy {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.profile-name {
		font-weight: 600;
		color: var(--casa-text-strong);
	}

	.profile-detail {
		font-size: 0.85rem;
		color: var(--casa-text-secondary);
	}

	.profile-check {
		margin-left: auto;
		color: var(--casa-text-strong);
	}
}

@media screen and (max-width: 480px) {
	.login-panel {
		margin: 0 1rem;
		padding: 1.5rem 1.25rem !important;

		.is-128x128 {
			height: 96px;
			width: 96px;
		}

		.is-3 {
			font-size: 1.5rem;
		}

		&.step1 {
			.is-2 {
				font-size: 1.5rem;
			}

			.subtitle {
				font-size: 1rem;
			}
		}

		&.step4 {
			padding: 2.5rem !important;
		}
	}
}

// the words of the first step, on the card
.__attached_title {
	color: var(--casa-text-strong);
}

.__attached_sub_title {
	color: var(--casa-text-secondary);
}

.__op60 {
	opacity: 0.6;
}
</style>
