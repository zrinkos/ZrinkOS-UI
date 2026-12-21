// Copyright 2026 FRANORDE. Licensed under the Apache License, Version 2.0.
// ZrinkOS addition: store tests for the first-boot profile (see NOTICE).
// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.setConfig({ testTimeout: 30000 })

describe('the first-boot profile in the store', () => {
	beforeEach(() => {
		localStorage.clear()
		vi.resetModules()
	})

	it('remembers the pick in the store and in this browser', async () => {
		const store = (await import('@/store')).default
		store.commit('SET_PROFILE', 'pro')
		expect(store.state.profile).toBe('pro')
		expect(localStorage.getItem('profile')).toBe('pro')
	})

	it('ignores a profile it does not know', async () => {
		const store = (await import('@/store')).default
		store.commit('SET_PROFILE', 'server')
		expect(store.state.profile).toBe('simple')
		expect(localStorage.getItem('profile')).toBe('simple')
	})

	it('forgets it at sign-out, so the next account starts from the default', async () => {
		const store = (await import('@/store')).default
		store.commit('SET_PROFILE', 'diy')
		store.commit('CLEAR_USER')
		expect(store.state.profile).toBe('simple')
		expect(localStorage.getItem('profile')).toBeNull()
	})

	it('starts from the profile this browser cached', async () => {
		localStorage.setItem('profile', 'pro')
		const store = (await import('@/store')).default
		expect(store.state.profile).toBe('pro')
	})
})
