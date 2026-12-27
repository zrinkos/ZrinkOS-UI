// Added by ZrinkOS on 2026-12-27: tests for the login account chooser. See NOTICE.
// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import LoginAccounts from '@/components/account/LoginAccounts.vue'
import { assetUrl } from '@/plugins/assetUrl'
import { avatarUrl } from '@/views/loginAccounts'

const accounts = [
	{ id: 1, username: 'root', avatar: '/var/lib/casaos/1/avatar.png', updated_at: 't1', lastUsed: 2 },
	{ id: 2, username: 'ann', avatar: '', updated_at: '', lastUsed: 1 },
]

function open(props = {}) {
	return mount(LoginAccounts, {
		props: { accounts, ...props },
		global: { mocks: { $t: key => key } },
	})
}

describe('the login account chooser', () => {
	it('shows every account with its own picture and falls back to the default one', () => {
		const wrapper = open()
		const buttons = wrapper.findAll('button.login-account')

		expect(buttons).toHaveLength(2)
		expect(buttons.map(b => b.find('.login-account-name').text())).toEqual(['root', 'ann'])
		expect(buttons[0].find('img').attributes('src')).toBe(avatarUrl(accounts[0]))
		expect(buttons[0].find('img').attributes('src')).toContain(encodeURIComponent('/var/lib/casaos/1/avatar.png'))
		expect(buttons[1].find('img').attributes('src')).toBe(assetUrl('/img/account/default-avatar.svg'))
		expect(buttons[1].find('img').attributes('src')).not.toContain('/var/lib/casaos/')
		expect(wrapper.find('.login-accounts').attributes('aria-label')).toBe('Choose an account')
		expect(buttons[0].attributes('type')).toBe('button')
		wrapper.unmount()
	})

	it('marks the selected account, and none when the name is not in the list', () => {
		const selected = open({ selected: 'ann' })
		const buttons = selected.findAll('button.login-account')
		expect(buttons[0].attributes('aria-pressed')).toBe('false')
		expect(buttons[0].classes()).not.toContain('is-selected')
		expect(buttons[1].attributes('aria-pressed')).toBe('true')
		expect(buttons[1].classes()).toContain('is-selected')
		selected.unmount()

		const none = open({ selected: 'typed-by-hand' })
		expect(none.findAll('button.login-account').every(b => b.attributes('aria-pressed') === 'false')).toBe(true)
		none.unmount()
	})

	it('tells which account was clicked', async () => {
		const wrapper = open()
		await wrapper.findAll('button.login-account')[1].trigger('click')
		expect(wrapper.emitted('select')).toEqual([['ann']])
		wrapper.unmount()
	})

	it('shows the default picture when an account picture cannot be loaded', async () => {
		const wrapper = open()
		const image = wrapper.find('button.login-account img')
		expect(image.attributes('src')).toContain(encodeURIComponent('/var/lib/casaos/1/avatar.png'))

		await image.trigger('error')

		expect(image.attributes('src')).toBe(assetUrl('/img/account/default-avatar.svg'))
		// a second error on the fallback itself changes nothing
		await image.trigger('error')
		expect(image.attributes('src')).toBe(assetUrl('/img/account/default-avatar.svg'))
		wrapper.unmount()
	})
})
