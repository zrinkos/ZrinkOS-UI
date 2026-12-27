// Copyright 2026 FRANORDE. Licensed under the Apache License, Version 2.0.
// ZrinkOS addition: tests for the profile row of the settings (see NOTICE).
// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import Buefy from 'buefy'
import { describe, expect, it, vi } from 'vitest'
import ProfileRow from './ProfileRow.vue'

const saved = vi.fn()

vi.mock('@/profile', () => ({
	saveAccountProfile: (...args) => saved(...args),
}))

const t = (key, params) => (params ? key.replace(/\{(\w+)\}/g, (_, k) => params[k]) : key)

function row(profile = 'simple') {
	const store = { state: { profile }, commit: vi.fn() }
	const toast = { open: vi.fn() }
	const wrapper = mount(ProfileRow, {
		props: { out: false },
		global: {
			plugins: [Buefy],
			mocks: {
				$t: t,
				$store: store,
				$api: { users: {} },
				$buefy: { toast },
			},
		},
	})
	return { wrapper, store, toast }
}

describe('the profile row of the settings', () => {
	it('shows the account profile and offers the three profiles', () => {
		const { wrapper } = row('pro')
		const select = wrapper.find('select')
		expect(select.element.value).toBe('pro')
		expect(select.findAll('option').map(option => option.text())).toEqual(['Simple', 'Pro', 'DIY'])
	})

	it('saves a new profile in the account', async () => {
		saved.mockReset()
		saved.mockImplementation((api, store, value) => {
			store.commit('SET_PROFILE', value)
			return Promise.resolve(value)
		})
		const { wrapper, store } = row('simple')
		await wrapper.find('select').setValue('diy')
		expect(saved).toHaveBeenCalledWith({ users: {} }, store, 'diy')
		expect(store.commit).toHaveBeenCalledWith('SET_PROFILE', 'diy')
	})

	it('says so when the box refuses the profile', async () => {
		saved.mockReset()
		saved.mockRejectedValue(new Error('refused'))
		const { wrapper, toast } = row('simple')
		await wrapper.vm.choose('pro')
		expect(toast.open).toHaveBeenCalledWith(expect.objectContaining({
			message: 'Could not save your profile. Try again.',
			type: 'is-danger',
		}))
	})
})
