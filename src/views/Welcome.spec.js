// Modified by ZrinkOS on 2026-12-20 and 2026-12-21: expect ZrinkOS branding, the first-boot profile pick and the ZrinkOS first-steps link. See NOTICE.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import en from '@/assets/lang/en_US.json'
import fr from '@/assets/lang/fr_FR.json'
import it_IT from '@/assets/lang/it_IT.json'

// The page's animations need more scaffolding than a mount is worth: the
// template is checked as text.
const source = readFileSync('src/views/Welcome.vue', 'utf8')
const local = 'The first account is created on the device running ZrinkOS. Once it exists, reload this page to sign in.'

describe('welcome, first account made on the machine', () => {
	it('says so instead of offering the form', () => {
		expect(source).toMatch(/v-if="\$store.state.firstAdmin === 'local'"[^>]*>\{\{\s*\$t\('The first account is created on the device running ZrinkOS/)
		expect(source).toMatch(/<template v-else>\s*<h2[^>]*>\{\{\s*\$t\(`Let's create your initial account`\)/)
	})

	it('says it in English, French and Italian', () => {
		expect(en[local]).toBe(local)
		expect(fr[local]).toBeTruthy()
		expect(fr[local]).not.toBe(local)
		expect(it_IT[local]).toBeTruthy()
		expect(it_IT[local]).not.toBe(local)
	})
})

describe('welcome, the first steps', () => {
	const firstSteps = 'New here? Read the first steps'

	it('points to the ZrinkOS README, whoever makes the first account', () => {
		const step1 = source.match(/<div v-if="step == 1"[\s\S]*?<div v-if="step == 2">/)[0]
		const link = step1.match(/<a [^>]*href="https:\/\/github\.com\/FRANORDE\/ZrinkOS#readme"[^>]*>[\s\S]*?<\/a>/)
		expect(link).toBeTruthy()
		expect(link[0]).toContain(`$t('${firstSteps}')`)
		expect(link[0]).toMatch(/target="_blank"/)
		expect(link[0]).toMatch(/rel="noopener[^"]*"/)
		// outside the v-if / v-else on who makes the account: shown in both cases
		expect(step1.slice(step1.lastIndexOf('</template>'))).toContain(firstSteps)
	})

	it('says it in English and French', () => {
		expect(en[firstSteps]).toBe(firstSteps)
		expect(fr[firstSteps]).toBeTruthy()
		expect(fr[firstSteps]).not.toBe(firstSteps)
	})
})

describe('welcome, the ZrinkOS brand', () => {
	it('shows the ZrinkOS mark and name', () => {
		expect(source).toContain(`$asset('/img/logo/zrinkos.svg')`)
		expect(source).toMatch(/alt="ZrinkOS"/)
		expect(source).toContain(`$t('Welcome to ZrinkOS')`)
		expect(en['Welcome to ZrinkOS']).toBe('Welcome to ZrinkOS')
		expect(fr['Welcome to ZrinkOS']).toBeTruthy()
		expect(it_IT['Welcome to ZrinkOS']).toBeTruthy()
	})
})

describe('welcome, the first-boot profile', () => {
	const step3 = source.match(/<div v-if="step == 3"[\s\S]*?<div v-if="step == 4"/)?.[0] || ''
	const text = 'Choose your profile'

	it('comes after the account and before the done step', () => {
		expect(step3).toContain('v-for="item in profiles"')
		expect(step3).toContain('@click="profile = item.id"')
		expect(step3).toContain('@click="saveProfile"')
		expect(step3).toContain(`$t('${text}')`)
		expect(step3).toContain(`$t('Continue')`)
		// the done animation moved to step 4 and still finishes the wizard
		const step4 = source.match(/<div v-if="step == 4"[\s\S]*?<\/template>/)?.[0] || ''
		expect(step4).toContain('@complete="complete"')
		expect(source).toMatch(/await saveAccountProfile\(this\.\$api, this\.\$store, this\.profile\)[\s\S]*?this\.goToStep\(4\)/)
	})

	it('offers Simple, Pro and DIY', () => {
		expect(source).toMatch(/id: 'simple'[\s\S]*?id: 'pro'[\s\S]*?id: 'diy'/)
	})

	it('keeps the pick in the account profile storage', () => {
		expect(source).toContain(`import { saveAccountProfile } from '@/profile'`)
	})

	it('says it in English, French and Italian', () => {
		const keys = [
			text,
			'You can change this later.',
			'Dashboard and app tiles, with the App Store first.',
			'Storage first: the storage card and Files ahead of the rest.',
			'A blank dashboard: home cards hidden until you turn them on.',
			'Profile',
			'Simple',
			'Pro',
			'DIY',
			'Could not save your profile. Try again.',
		]
		for (const key of keys) {
			expect(en[key]).toBeTruthy()
			expect(fr[key]).toBeTruthy()
			expect(it_IT[key]).toBeTruthy()
		}
	})
})
