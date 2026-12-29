// Modified by ZrinkOS on 2026-12-29: expect ZrinkOS wording and cleanup of inherited ReCasaOS links, telemetry and official-relay defaults. See NOTICE.
import { describe, expect, it } from 'vitest'
import { shareLink } from './share'

// The URLs vue-social-sharing built for the two modals that used it, pinned so
// a share button cannot quietly start pointing somewhere else.
const content = {
	url: 'https://github.com/zrinkos/ZrinkOS',
	title: 'I\'m using ZrinkOS',
	description: 'I\'m using ZrinkOS',
	hashtags: 'homecloud,opensource',
}

describe('shareLink', () => {
	it('builds the Facebook url with only the first hashtag', () => {
		expect(shareLink('facebook', content)).toBe(
			'https://www.facebook.com/sharer/sharer.php'
			+ '?u=https%3A%2F%2Fgithub.com%2Fzrinkos%2FZrinkOS'
			+ '&title=I\'m%20using%20ZrinkOS'
			+ '&description=I\'m%20using%20ZrinkOS'
			+ '&quote=&hashtag=%23homecloud',
		)
	})

	it('builds the Twitter url with the raw hashtag list', () => {
		expect(shareLink('twitter', content)).toBe(
			'https://twitter.com/intent/tweet'
			+ '?text=I\'m%20using%20ZrinkOS'
			+ '&url=https%3A%2F%2Fgithub.com%2Fzrinkos%2FZrinkOS'
			+ '&hashtags=homecloud,opensource',
		)
	})

	it('builds the Reddit url, which takes no hashtags', () => {
		expect(shareLink('reddit', content)).toBe(
			'https://www.reddit.com/submit'
			+ '?url=https%3A%2F%2Fgithub.com%2Fzrinkos%2FZrinkOS'
			+ '&title=I\'m%20using%20ZrinkOS',
		)
	})

	it('leaves the hashtag parameters empty when there are none', () => {
		expect(shareLink('facebook', { url: 'x', title: 'y' })).toContain('&hashtag=')
		expect(shareLink('twitter', { url: 'x', title: 'y' })).not.toContain('hashtags')
	})
})
