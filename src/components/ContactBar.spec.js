// @vitest-environment happy-dom
// Modified by ZrinkOS on 2026-12-21: contact links now point to ZrinkOS. See NOTICE.

import { mount } from '@vue/test-utils'
import Buefy from 'buefy'
import { describe, expect, it, vi } from 'vitest'
import ContactBar from '@/components/ContactBar.vue'
import i18n from '@/plugins/i18n'

// require.context has no Vite equivalent; an empty table makes $t return its key.
vi.mock('@/assets/lang', () => ({ default: { en_us: {} } }))

describe('contact bar', () => {
	it('links to the documentation, the issues and the repository of ZrinkOS, nothing else', () => {
		const wrapper = mount(ContactBar, { global: { plugins: [Buefy, i18n] } })
		const links = wrapper.findAll('a')
		expect(links.map(a => a.attributes('href'))).toEqual([
			'https://github.com/FRANORDE/ZrinkOS#readme',
			'https://github.com/zrinkos/ZrinkOS/issues',
			'https://github.com/FRANORDE/ZrinkOS',
		])
		for (const a of links) {
			expect(a.attributes('rel')).toContain('noopener')
			expect(a.attributes('target')).toBe('_blank')
		}
		// The right-anchored tooltip rule in the style block targets this path.
		expect(wrapper.find('.contact-bar .b-tooltip:last-child .tooltip-content.contact-tip').text()).toBe('Visit our Github')
		wrapper.unmount()
	})
})
