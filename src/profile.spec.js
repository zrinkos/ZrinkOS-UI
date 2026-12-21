// Copyright 2026 FRANORDE. Licensed under the Apache License, Version 2.0.
// ZrinkOS addition: tests for the first-boot profile selection (see NOTICE).
import { describe, expect, it, vi } from 'vitest'
import {
	cachedProfile,
	cacheProfile,
	clearCachedProfile,
	defaultAppOrder,
	loadAccountProfile,
	normalizeProfile,
	profileOf,
	saveAccountProfile,
} from '@/profile'

function memoryStorage() {
	const kept = new Map()
	return {
		getItem: key => (kept.has(key) ? kept.get(key) : null),
		setItem: (key, value) => kept.set(key, String(value)),
		removeItem: key => kept.delete(key),
	}
}

describe('the first-boot profile', () => {
	it('accepts only a known profile, with simple as the default', () => {
		expect(normalizeProfile('simple')).toBe('simple')
		expect(normalizeProfile('pro')).toBe('pro')
		expect(normalizeProfile('diy')).toBe('diy')
		expect(normalizeProfile('')).toBe('simple')
		expect(normalizeProfile(undefined)).toBe('simple')
		expect(normalizeProfile('server')).toBe('simple')
	})

	it('caches the profile in this browser and forgets it when told', () => {
		const storage = memoryStorage()
		expect(cachedProfile(storage)).toBe('simple')
		cacheProfile('pro', storage)
		expect(cachedProfile(storage)).toBe('pro')
		cacheProfile('nonsense', storage)
		expect(cachedProfile(storage)).toBe('simple')
		cacheProfile('diy', storage)
		clearCachedProfile(storage)
		expect(cachedProfile(storage)).toBe('simple')
	})

	it('reads the profile out of the account answer', () => {
		expect(profileOf({ profile: 'diy' })).toBe('diy')
		expect(profileOf('')).toBe('simple')
		expect(profileOf(null)).toBe('simple')
		expect(profileOf({ profile: 'unknown' })).toBe('simple')
	})

	it('puts Files first for Pro and keeps App Store first for the others', () => {
		expect(defaultAppOrder('pro')).toEqual(['Files', 'App Store'])
		expect(defaultAppOrder('simple')).toEqual(['App Store', 'Files'])
		expect(defaultAppOrder('diy')).toEqual(['App Store', 'Files'])
		expect(defaultAppOrder('unknown')).toEqual(['App Store', 'Files'])
	})
})

describe('saving the profile in the account', () => {
	it('stores the profile and its app order, and puts it in the store', async () => {
		const setCustomStorage = vi.fn(() => Promise.resolve({ data: { success: 200 } }))
		const store = { commit: vi.fn() }
		const api = { users: { setCustomStorage } }

		await expect(saveAccountProfile(api, store, 'pro')).resolves.toBe('pro')
		expect(setCustomStorage).toHaveBeenNthCalledWith(1, 'profile', { profile: 'pro' })
		expect(setCustomStorage).toHaveBeenNthCalledWith(2, 'app_order', { data: ['Files', 'App Store'] })
		expect(store.commit).toHaveBeenCalledWith('SET_PROFILE', 'pro')
	})

	it('does not move on when the box refuses the profile', async () => {
		const setCustomStorage = vi.fn(() => Promise.resolve({ data: { success: 10013, message: 'refused' } }))
		const store = { commit: vi.fn() }
		const api = { users: { setCustomStorage } }

		await expect(saveAccountProfile(api, store, 'simple')).rejects.toThrow('refused')
		expect(store.commit).not.toHaveBeenCalled()
		expect(setCustomStorage).toHaveBeenCalledTimes(1)
	})

	it('keeps the profile when only the app order fails', async () => {
		const setCustomStorage = vi.fn((key) => {
			if (key === 'app_order')
				return Promise.reject(new Error('500'))
			return Promise.resolve({ data: { success: 200 } })
		})
		const store = { commit: vi.fn() }
		const api = { users: { setCustomStorage } }

		await expect(saveAccountProfile(api, store, 'diy')).resolves.toBe('diy')
		expect(store.commit).toHaveBeenCalledWith('SET_PROFILE', 'diy')
	})
})

describe('reading the profile from the account', () => {
	it('puts the stored profile in the store', async () => {
		const getCustomStorage = vi.fn(() => Promise.resolve({ data: { success: 200, data: { profile: 'pro' } } }))
		const store = { commit: vi.fn() }

		await loadAccountProfile({ users: { getCustomStorage } }, store)
		expect(getCustomStorage).toHaveBeenCalledWith('profile')
		expect(store.commit).toHaveBeenCalledWith('SET_PROFILE', 'pro')
	})

	it('treats an account that never chose as the default profile', async () => {
		const getCustomStorage = vi.fn(() => Promise.resolve({ data: { success: 200, data: '' } }))
		const store = { commit: vi.fn() }

		await loadAccountProfile({ users: { getCustomStorage } }, store)
		expect(store.commit).toHaveBeenCalledWith('SET_PROFILE', 'simple')
	})

	it('keeps the cached profile when the box does not answer', async () => {
		const getCustomStorage = vi.fn(() => Promise.reject(new Error('offline')))
		const store = { commit: vi.fn() }

		await expect(loadAccountProfile({ users: { getCustomStorage } }, store)).resolves.toBeUndefined()
		expect(store.commit).not.toHaveBeenCalled()
	})

	it('keeps the cached profile when the answer is not a success', async () => {
		const getCustomStorage = vi.fn(() => Promise.resolve({ data: { success: 500 } }))
		const store = { commit: vi.fn() }

		await loadAccountProfile({ users: { getCustomStorage } }, store)
		expect(store.commit).not.toHaveBeenCalled()
	})
})
