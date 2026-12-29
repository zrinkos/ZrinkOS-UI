// Modified by ZrinkOS on 2026-12-29: ZrinkOS branding and cleanup of inherited ReCasaOS links, telemetry and official-relay defaults. See NOTICE.
// The icon guessed for an app from a name: dashboardicons.com (homarr-labs/dashboard-icons, Apache-2.0, ~3,600 icons).
const DASHBOARD_ICONS = 'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/png/'

// The icon name of an image, as the form always took it: the last part of the path, without the tag.
export function iconNameFromImage(image) {
	return image ? image.split(':')[0].split('/').pop() : ''
}

export function guessedIcon(name) {
	return name ? `${DASHBOARD_ICONS}${name}.png` : ''
}
