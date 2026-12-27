// Added by ZrinkOS on 2026-12-27: the store starts even with damaged or blocked browser storage. See NOTICE.
// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('the store state on a browser with damaged or blocked storage', () => {
	beforeEach(() => {
		localStorage.clear()
		vi.resetModules()
	})

	afterEach(() => {
		vi.restoreAllMocks()
	})

	it('reads no network storage when the saved value is not a list', async () => {
		localStorage.setItem('networkStorage', '{broken')
		expect((await import('./state')).default.networkStorage).toEqual([])

		vi.resetModules()
		localStorage.setItem('networkStorage', '{"path":"/mnt/x"}')
		expect((await import('./state')).default.networkStorage).toEqual([])
	})

	it('starts when the browser refuses localStorage', async () => {
		vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
			throw new Error('blocked')
		})
		const state = (await import('./state')).default
		expect(state.networkStorage).toEqual([])
		expect(state.desktopScene).toBe('')
		expect(state.user).toMatchObject({ username: '', id: 0 })
		expect(state.appLaunchInIframe).toBe(true)
		expect(state.profile).toBe('simple')
		expect(state.loginStyle).toBe('classic')
	})
})
