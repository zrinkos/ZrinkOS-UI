// Added by ZrinkOS on 2026-12-27: tests for the login page's remembered accounts. See NOTICE.
// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { avatarUrl, forgetAccount, knownAccounts, lastUsedAccount, LOGIN_ACCOUNTS_KEY, rememberAccount, syncAccounts } from './loginAccounts'

function memory(initial = {}) {
	const data = { ...initial }
	return {
		getItem: k => (k in data ? data[k] : null),
		setItem: (k, v) => { data[k] = String(v) },
		data,
	}
}

describe('the accounts the login page offers', () => {
	beforeEach(() => localStorage.clear())

	it('remembers a signed-in account with its own picture and puts the owner first', () => {
		rememberAccount({ id: 2, username: 'ann', avatar: '/var/lib/casaos/2/avatar.png', updated_at: '2026-12-27T10:00:00Z' })
		rememberAccount({ id: 1, username: 'root', avatar: '/var/lib/casaos/1/avatar.png' })

		expect(knownAccounts()).toEqual([
			{ id: 1, username: 'root', avatar: '/var/lib/casaos/1/avatar.png', updated_at: '', lastUsed: expect.any(Number) },
			{ id: 2, username: 'ann', avatar: '/var/lib/casaos/2/avatar.png', updated_at: '2026-12-27T10:00:00Z', lastUsed: expect.any(Number) },
		])
		expect(lastUsedAccount().username).toBe('root')
	})

	it('preselects the account used last, even after it stopped being the owner', () => {
		rememberAccount({ id: 1, username: 'root' })
		rememberAccount({ id: 2, username: 'ann' })
		expect(lastUsedAccount().username).toBe('ann')

		rememberAccount({ id: 1, username: 'root' })
		expect(lastUsedAccount().username).toBe('root')
		expect(knownAccounts().map(a => a.username)).toEqual(['root', 'ann'])
	})

	it('updates an account in place when its name or picture changes', () => {
		const now = vi.spyOn(Date, 'now')
		now.mockReturnValue(1000)
		rememberAccount({ id: 1, username: 'root', avatar: '/var/lib/casaos/1/avatar.png', updated_at: 't1' })
		rememberAccount({ id: 1, username: 'owner', avatar: '/var/lib/casaos/1/avatar.png', updated_at: 't2' })
		expect(knownAccounts()).toHaveLength(1)
		expect(knownAccounts()[0]).toMatchObject({ id: 1, username: 'owner', avatar: '/var/lib/casaos/1/avatar.png', updated_at: 't2' })

		// the same path with a new stamp (an upload in place) keeps one row and the new stamp
		rememberAccount({ id: 1, username: 'owner', avatar: '/var/lib/casaos/1/avatar.png', updated_at: 't3' })
		expect(knownAccounts()).toEqual([{ id: 1, username: 'owner', avatar: '/var/lib/casaos/1/avatar.png', updated_at: 't3', lastUsed: expect.any(Number) }])

		// a new path without a stamp of its own gets a fresh cache-buster
		rememberAccount({ id: 1, username: 'owner', avatar: '/var/lib/casaos/1/new.png' })
		expect(knownAccounts()[0].updated_at).toBe('1000')
		now.mockRestore()
	})

	it('replaces an account whose name now belongs to another number', () => {
		rememberAccount({ id: 1, username: 'root', avatar: '/var/lib/casaos/1/avatar.png' })
		rememberAccount({ id: 3, username: 'root', avatar: '/var/lib/casaos/3/avatar.png' })

		expect(knownAccounts()).toHaveLength(1)
		expect(knownAccounts()[0]).toMatchObject({ id: 3, username: 'root', avatar: '/var/lib/casaos/3/avatar.png' })
	})

	it('ignores rows that are not accounts and survives a browser that keeps nothing', () => {
		localStorage.setItem(LOGIN_ACCOUNTS_KEY, '{not json')
		expect(knownAccounts()).toEqual([])
		expect(rememberAccount(null)).toEqual([])
		expect(rememberAccount({ id: 1, username: '' })).toEqual([])

		localStorage.setItem(LOGIN_ACCOUNTS_KEY, JSON.stringify([
			{ id: 1, username: 'root' },
			{ id: 1, username: 'root again' },
			{ id: 2, username: 'root' },
			{ id: 'x', username: 'no id' },
			null,
		]))
		expect(knownAccounts()).toEqual([
			{ id: 1, username: 'root', avatar: '', updated_at: '', lastUsed: 0 },
			{ id: 0, username: 'no id', avatar: '', updated_at: '', lastUsed: 0 },
		])

		const denied = () => {
			throw new Error('denied')
		}
		const broken = { getItem: denied, setItem: denied }
		expect(knownAccounts(broken)).toEqual([])
		expect(() => rememberAccount({ id: 1, username: 'root' }, broken)).not.toThrow()
		expect(lastUsedAccount(broken)).toBeNull()
	})

	it('keeps at most fifty accounts, the newest included', () => {
		for (let id = 1; id <= 60; id++) {
			rememberAccount({ id, username: `user${id}` })
		}
		const accounts = knownAccounts()
		expect(accounts).toHaveLength(50)
		expect(accounts.map(a => a.id)).toEqual(Array.from({ length: 50 }, (_, i) => i + 11))
		expect(accounts[accounts.length - 1].username).toBe('user60')

		// using an older account keeps it, and the next new one still makes room for itself
		rememberAccount({ id: 11, username: 'user11' })
		rememberAccount({ id: 61, username: 'user61' })
		const ids = knownAccounts().map(a => a.id)
		expect(ids).toHaveLength(50)
		expect(ids).toContain(11)
		expect(ids).toContain(61)
		expect(ids).not.toContain(12)
	})
})

describe('syncing with the owner’s account list', () => {
	beforeEach(() => localStorage.clear())

	it('adds the accounts the box has, keeps known pictures, and drops deleted ones', () => {
		rememberAccount({ id: 1, username: 'root', avatar: '/var/lib/casaos/1/avatar.png', updated_at: 't1' })
		rememberAccount({ id: 9, username: 'gone', avatar: '/var/lib/casaos/9/avatar.png' })

		// GET /v1/users carries no avatar or updated_at
		const list = syncAccounts([
			{ id: 1, username: 'root', role: 'admin' },
			{ id: 2, username: 'ann', role: 'user' },
		])

		expect(list.map(a => a.username)).toEqual(['root', 'ann'])
		expect(list[0]).toMatchObject({ id: 1, username: 'root', avatar: '/var/lib/casaos/1/avatar.png', updated_at: 't1' })
		expect(list[1]).toMatchObject({ id: 2, username: 'ann', avatar: '', updated_at: '' })
		expect(lastUsedAccount().username).toBe('root')
	})

	it('takes a picture when the row carries one', () => {
		rememberAccount({ id: 1, username: 'root', avatar: '/var/lib/casaos/1/avatar.png', updated_at: 't1' })
		syncAccounts([{ id: 1, username: 'root', avatar: '/var/lib/casaos/1/avatar.png' }, { id: 2, username: 'ann', avatar: '/var/lib/casaos/2/avatar.png' }])

		expect(knownAccounts().map(a => a.avatar)).toEqual(['/var/lib/casaos/1/avatar.png', '/var/lib/casaos/2/avatar.png'])
	})

	it('removes one deleted account by its number', () => {
		rememberAccount({ id: 1, username: 'root' })
		rememberAccount({ id: 2, username: 'ann' })

		expect(forgetAccount(2).map(a => a.username)).toEqual(['root'])
		expect(forgetAccount('not a number').map(a => a.username)).toEqual(['root'])
	})
})

describe('the picture address', () => {
	beforeEach(() => localStorage.clear())

	it('is empty without a picture, and points at the account’s own file with a cache-buster', () => {
		expect(avatarUrl(null)).toBe('')
		expect(avatarUrl({ avatar: '' })).toBe('')
		expect(avatarUrl({ avatar: '/var/lib/casaos/2/avatar.png' })).toBe('/v1/users/image?path=%2Fvar%2Flib%2Fcasaos%2F2%2Favatar.png')
		expect(avatarUrl({ avatar: '/var/lib/casaos/2/avatar.png', updated_at: '2026-12-27T10:00:00Z' }))
			.toBe('/v1/users/image?path=%2Fvar%2Flib%2Fcasaos%2F2%2Favatar.png&time=2026-12-27T10%3A00%3A00Z')
	})

	it('uses the storage given instead of the browser', () => {
		const s = memory()
		rememberAccount({ id: 1, username: 'root', avatar: '/a b.png' }, s)
		expect(knownAccounts(s)).toHaveLength(1)
		expect(avatarUrl(knownAccounts(s)[0])).toBe('/v1/users/image?path=%2Fa%20b.png')
		expect(localStorage.getItem(LOGIN_ACCOUNTS_KEY)).toBeNull()
	})
})
