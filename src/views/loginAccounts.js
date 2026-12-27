// Added by ZrinkOS on 2026-12-27: accounts this browser has seen, for the login chooser. See NOTICE.
// Accounts this browser has seen, for the login page's chooser. The box does
// not tell an unauthenticated visitor who has an account on it (GET
// /v1/users/name needs a session), so the list stays in this browser: an
// account is added when it signs in, when the owner's Accounts screen reads
// the accounts, or when the first account is made. It survives signing out
// (the router forgets the session's keys, not this one). Avatars are served by
// the public GET /v1/users/image from the account's own folder, the path of
// which comes with the signed-in user.

export const LOGIN_ACCOUNTS_KEY = 'known_accounts'

const MAX_ACCOUNTS = 50
const AVATAR_PREFIX = '/v1/users/image?path='

function storageOf(storage) {
	return storage ?? (typeof localStorage === 'undefined' ? null : localStorage)
}

function positiveInt(value) {
	const n = Number(value)
	return Number.isInteger(n) && n > 0 ? n : 0
}

function normalize(raw) {
	if (!raw || typeof raw !== 'object' || typeof raw.username !== 'string' || !raw.username) {
		return null
	}
	return {
		id: positiveInt(raw.id),
		username: raw.username,
		avatar: typeof raw.avatar === 'string' ? raw.avatar : '',
		updated_at: typeof raw.updated_at === 'string' ? raw.updated_at : '',
		lastUsed: Number.isFinite(Number(raw.lastUsed)) && Number(raw.lastUsed) > 0 ? Number(raw.lastUsed) : 0,
	}
}

function read(storage) {
	try {
		const raw = JSON.parse(storageOf(storage)?.getItem(LOGIN_ACCOUNTS_KEY) || '[]')
		if (!Array.isArray(raw)) {
			return []
		}
		const out = []
		for (const item of raw) {
			const account = normalize(item)
			if (!account) {
				continue
			}
			// one row per account: a broken list with the same id or name twice keeps the first
			if (out.some(a => (account.id && a.id === account.id) || a.username === account.username)) {
				continue
			}
			out.push(account)
			if (out.length >= MAX_ACCOUNTS) {
				break
			}
		}
		return out
	} catch {
		return []
	}
}

function write(storage, list) {
	try {
		storageOf(storage)?.setItem(LOGIN_ACCOUNTS_KEY, JSON.stringify(list.slice(0, MAX_ACCOUNTS)))
	} catch {
		// a browser that keeps nothing still signs in; the chooser is just empty
	}
}

function byIdOrder(a, b) {
	return (a.id || Number.MAX_SAFE_INTEGER) - (b.id || Number.MAX_SAFE_INTEGER) || a.username.localeCompare(b.username)
}

function indexOfAccount(list, incoming) {
	if (incoming.id) {
		const byId = list.findIndex(a => a.id === incoming.id)
		if (byId >= 0) {
			return byId
		}
	}
	return list.findIndex(a => a.username === incoming.username)
}

function mergeIncoming(existing, incoming, raw) {
	// an account with another id is another account, even with the same name
	const same = existing && (!incoming.id || !existing.id || existing.id === incoming.id)
	const base = same ? existing : null
	const avatar = raw && typeof raw === 'object' && 'avatar' in raw ? incoming.avatar : (base?.avatar || '')
	let updatedAt = raw && typeof raw === 'object' && 'updated_at' in raw && incoming.updated_at ? incoming.updated_at : (base?.updated_at || '')
	// A new picture at the same folder path (avatar.png) keeps its path: a
	// changed path from an older row gets a new cache-busting value.
	if (base && avatar && avatar !== (base.avatar || '')) {
		updatedAt = String(Date.now())
	}
	return { ...incoming, avatar, updated_at: updatedAt, lastUsed: base?.lastUsed || 0 }
}

// The accounts the login page can offer, owner first (ids are given in order).
export function knownAccounts(storage) {
	return read(storage).sort(byIdOrder)
}

// The account to preselect on the login page: the last one to sign in or be
// remembered, else the first in the list.
export function lastUsedAccount(storage) {
	const accounts = knownAccounts(storage)
	return [...accounts].sort((a, b) => b.lastUsed - a.lastUsed || byIdOrder(a, b))[0] || null
}

// Remembers the account that just signed in (or changed its own name or
// picture), making it the one the login page preselects next time.
export function rememberAccount(user, storage) {
	const incoming = normalize(user)
	if (!incoming) {
		return knownAccounts(storage)
	}
	const list = read(storage)
	const index = indexOfAccount(list, incoming)
	const existing = index >= 0 ? list[index] : null
	const merged = mergeIncoming(existing, incoming, user)
	merged.lastUsed = Math.max(Date.now(), ...list.map(a => a.lastUsed + 1))
	if (index >= 0) {
		list[index] = merged
	} else {
		// at capacity, make room for the account just used by dropping the least recently used one
		if (list.length >= MAX_ACCOUNTS) {
			let oldest = 0
			for (let i = 1; i < list.length; i++) {
				if (list[i].lastUsed < list[oldest].lastUsed) {
					oldest = i
				}
			}
			list.splice(oldest, 1)
		}
		list.push(merged)
	}
	write(storage, list)
	return knownAccounts(storage)
}

// The owner's Accounts screen has the whole list: what is no longer there is
// gone from this browser too, and what is still there keeps its picture and
// last-used time (the list route does not carry them).
export function syncAccounts(rows, storage) {
	const previous = read(storage)
	const next = []
	for (const row of Array.isArray(rows) ? rows : []) {
		const incoming = normalize(row)
		if (!incoming) {
			continue
		}
		const existing = previous[indexOfAccount(previous, incoming)] || null
		const merged = mergeIncoming(existing, incoming, row)
		if (next.some(a => (merged.id && a.id === merged.id) || a.username === merged.username)) {
			continue
		}
		next.push(merged)
		if (next.length >= MAX_ACCOUNTS) {
			break
		}
	}
	write(storage, next)
	return knownAccounts(storage)
}

export function forgetAccount(id, storage) {
	const accountId = positiveInt(id)
	if (!accountId) {
		return knownAccounts(storage)
	}
	write(storage, read(storage).filter(a => a.id !== accountId))
	return knownAccounts(storage)
}

// Where the account's picture is, from the path the box gave its user row;
// '' when it has no picture (the caller shows the default).
export function avatarUrl(account) {
	if (!account || typeof account.avatar !== 'string' || !account.avatar) {
		return ''
	}
	let url = `${AVATAR_PREFIX}${encodeURIComponent(account.avatar)}`
	if (account.updated_at) {
		url += `&time=${encodeURIComponent(account.updated_at)}`
	}
	return url
}
