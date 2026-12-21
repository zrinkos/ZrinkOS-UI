// @vitest-environment happy-dom
// Modified by ZrinkOS on 2026-12-21: expect ZrinkOS credit and no ReCasaOS funding link. See NOTICE.

import { mount } from '@vue/test-utils'
import Buefy from 'buefy'
import { describe, expect, it, vi } from 'vitest'
import BrandBar from '@/components/BrandBar.vue'
import i18n from '@/plugins/i18n'

vi.mock('@/assets/lang', () => ({ default: { en_us: {} } }))

describe('the brand bar', () => {
	it('says who made it and whose work it stands on, in small type, each part kept whole', () => {
		const wrapper = mount(BrandBar, { global: { plugins: [Buefy, i18n] } })
		expect(wrapper.classes()).toContain('is-compact')
		expect(wrapper.findAll('.brand-line')).toHaveLength(1)
		const parts = wrapper.findAll('.brand-line > .brand-part').map(part => part.text())
		expect(parts).toEqual(['Made with ❤️ by ZrinkOS and YOU!', 'Built on ReCasaOS, a fork of CasaOS by IceWhale'])
		expect(wrapper.find('img').attributes('height')).toBe('16')
		expect(wrapper.find('img').attributes('alt')).toBe('ZrinkOS')
		expect(wrapper.find('img').attributes('src')).toContain('zrinkos.svg')
		wrapper.unmount()
	})

	it('carries no ReCasaOS funding link', () => {
		const wrapper = mount(BrandBar, { global: { plugins: [Buefy, i18n] } })
		const link = wrapper.find('a.brand-part')
		expect(link.exists()).toBe(false)
		wrapper.unmount()
	})
})
