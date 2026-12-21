// Copyright 2026 FRANORDE. Licensed under the Apache License, Version 2.0.
// ZrinkOS addition: first-boot profile selection (see NOTICE).
// The profile chosen on first boot: the layout the box starts with.
// 'simple' is the dashboard with app tiles, 'pro' puts storage first, 'diy'
// starts from a config file. It is kept in the account (UserService custom
// storage, key 'profile') and cached in this browser, so screens know it
// before the box answers — like the login style.

export const PROFILES = ['simple', 'pro', 'diy']
export const DEFAULT_PROFILE = 'simple'
export const PROFILE_KEY = 'profile'
export const APP_ORDER_KEY = 'app_order'

const CACHE_KEY = 'profile'

function storageOf(storage) {
	return storage ?? (typeof localStorage === 'undefined' ? null : localStorage)
}

// Anything unknown is the default profile: an older box never stored one.
export function normalizeProfile(value) {
	return PROFILES.includes(value) ? value : DEFAULT_PROFILE
}

// The profile this browser saw last; 'simple' when it saw none, or cannot say.
export function cachedProfile(storage) {
	try {
		return normalizeProfile(storageOf(storage)?.getItem(CACHE_KEY))
	} catch {
		return DEFAULT_PROFILE
	}
}

export function cacheProfile(profile, storage) {
	try {
		storageOf(storage)?.setItem(CACHE_KEY, normalizeProfile(profile))
	} catch {
		// a browser that keeps nothing shows the default until the box answers
	}
}

export function clearCachedProfile(storage) {
	try {
		storageOf(storage)?.removeItem(CACHE_KEY)
	} catch {
		// nothing was cached
	}
}

// The profile in a GET /v1/users/current/custom/profile answer: an account that
// never chose (or a box that has no profiles) starts on the default.
export function profileOf(stored) {
	const value = stored && typeof stored === 'object' ? stored.profile : undefined
	return normalizeProfile(value)
}

// The dashboard's built-in app order for a profile: Pro puts Files (storage)
// before the App Store; the other profiles keep the usual order.
export function defaultAppOrder(profile) {
	return normalizeProfile(profile) === 'pro' ? ['Files', 'App Store'] : ['App Store', 'Files']
}

// Saves the chosen profile and its default app order in the account, and puts
// it in the store. Throws when the box refuses the profile, so the wizard can
// say so and let the account try again.
export async function saveAccountProfile(api, store, profile) {
	const chosen = normalizeProfile(profile)
	const res = await api.users.setCustomStorage(PROFILE_KEY, { profile: chosen })
	if (res?.data?.success !== 200)
		throw new Error(res?.data?.message || 'could not save the profile')
	store.commit('SET_PROFILE', chosen)
	// the order seeds the dashboard for the new account: a box that fails here
	// still has the profile saved and shows the default order
	await api.users.setCustomStorage(APP_ORDER_KEY, { data: defaultAppOrder(chosen) }).catch(() => {})
	return chosen
}

// Reads the account's profile and puts it in the store. Never throws: a box
// that does not answer keeps the cached profile, and an account that never
// chose one is the default.
export async function loadAccountProfile(api, store) {
	try {
		const res = await api.users.getCustomStorage(PROFILE_KEY)
		if (res?.data?.success !== 200)
			return
		store.commit('SET_PROFILE', profileOf(res.data.data))
	} catch {
		// the cached profile stays
	}
}
