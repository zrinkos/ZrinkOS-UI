// Modified by ZrinkOS on 2026-12-29: expect ZrinkOS wording and cleanup of inherited ReCasaOS links, telemetry and official-relay defaults. See NOTICE.
import { describe, expect, it } from 'vitest'
import { guessedIcon, iconNameFromImage } from './appIcon'

const DI = 'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/png/'

describe('the icon guessed for an app', () => {
	it('takes the last part of the image, without its tag, from dashboardicons', () => {
		expect(iconNameFromImage('ghcr.io/louislam/uptime-kuma:1')).toBe('uptime-kuma')
		expect(guessedIcon('uptime-kuma')).toBe(`${DI}uptime-kuma.png`)
		expect(guessedIcon(iconNameFromImage(''))).toBe('')
	})
})
