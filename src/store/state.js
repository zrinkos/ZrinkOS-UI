// Modified by ZrinkOS on 2026-12-20 and 2026-12-27: profile state, read from the browser cache; damaged or blocked browser storage no longer crashes startup. See NOTICE.
import { readNetInterface } from '@/components/dashboard/netInterface'
import { getDefaultWallpaperPath } from '@/components/wallpaper/wallpaperUtils'
import { desktopSceneKey } from '@/desktop/forget'
import { readAppLaunchPreference } from '@/mixins/app/appLaunchPreference'
import { cachedProfile } from '@/profile'
import { getUser } from '@/service/session'
import { cachedLoginStyle } from '@/views/loginStyle'

const appLaunch = readAppLaunchPreference()

// The account stored at sign-in, so the role is known before the first render. Anything unreadable is no role at all.
function storedUser() {
	try {
		const user = getUser()
		return user && typeof user === 'object' && !Array.isArray(user) ? user : {}
	} catch {
		return {}
	}
}

// The username, when this browser last saw that account on Desktop mode's scene (SET_DESKTOP_SCENE)
function storedDesktopScene() {
	const { username } = storedUser()
	if (!username) {
		return ''
	}
	try {
		return localStorage.getItem(desktopSceneKey(username)) ? username : ''
	} catch {
		return ''
	}
}

// The network shares this browser last saved: anything unreadable or not a list is none
function storedNetworkStorage() {
	try {
		const parsed = JSON.parse(localStorage.getItem('networkStorage'))
		return Array.isArray(parsed) ? parsed : []
	} catch {
		return []
	}
}

export const FILE_SORT_STORAGE_KEY = 'casaos-filebrowser-sort'

// How Files sorts, as this browser last left it: name A to Z when nothing usable is stored.
export function savedFileSort() {
	try {
		const { sort, order } = JSON.parse(localStorage.getItem(FILE_SORT_STORAGE_KEY))
		if (['name', 'date', 'size', 'format'].includes(sort) && ['asc', 'desc'].includes(order))
			return { sort, order }
	} catch {}
	return { sort: 'name', order: 'asc' }
}

export function emptyUser() {
	return {
		avatar: '',
		created_at: '',
		description: '',
		email: '',
		id: 0,
		nickname: '',
		role: '',
		updated_at: '',
		username: '',
	}
}

const state = {
	// User
	access_token: '',
	refresh_token: '',
	user: { ...emptyUser(), ...storedUser() },
	desktopScene: storedDesktopScene(),
	// true once the server has said who this is (GET /v1/users/current or the sign-in): the stored role alone is not enough for the Accounts screen
	roleConfirmed: false,
	// true once the server could not be asked who this is, twice (TopBar): the Accounts screen says so rather than wait
	roleFailed: false,
	initKey: '', // Initialization key for reg
	// where the first account is created: 'web' (here) or 'local' (on the machine)
	firstAdmin: 'web',

	sidebarOpen: false,

	// System Config
	// Whether installed apps open in the in-page dialog, and which apps are
	// excepted from it. Read from storage at startup so the choice survives a
	// reload.
	appLaunchInIframe: appLaunch.inIframe,
	appLaunchExceptions: appLaunch.exceptions,
	// installed apps all in a tab, the dashboard's own apps inside (CasaOS#276)
	appLaunchInstalledNewTab: appLaunch.installedInNewTab,

	// the network card the dashboard follows (CasaOS#291), '' for Automatic: this browser's copy until the account's is read
	networkInterface: readNetInterface(),

	// the drives the account hides (CasaOS#354): their ids, see components/dashboard/shownDevices.js
	hiddenDrives: [],
	// the names the account gave its drives, by drive key (CasaOS#354)
	driveNames: {},
	drivesRead: false,

	searchEngine: '',
	searchEngineSwitch: true,
	existingAppsSwitch: true,
	recommendSwitch: true,
	// 'classic' or 'desktop', the dashboard the signed-in account sees (src/desktop/mode.js)
	dashboardStyle: 'classic',
	// the first-boot profile: 'simple', 'pro' or 'diy' (src/profile.js)
	profile: cachedProfile(),

	siteLoading: true,
	needInitialization: false,
	// the login page the box shows: GET /v1/users/status says it, this browser the last answer
	loginStyle: cachedLoginStyle(),
	// whether the box ends every session it opens with the browser: GET /v1/users/status says it
	sessionEndsWithBrowser: false,
	hardwareInfo: {},
	isMobile: false,

	// Files
	operateObject: null,
	currentPath: '',
	isViewGird: true,
	...savedFileSort(),

	// Wallpaper
	wallpaperObject: {
		path: getDefaultWallpaperPath(),
		from: 'Built-in', // Built-in, Upload, Files
	},

	// Samba and nfs data
	networkStorage: storedNetworkStorage(),

	// shortcut data
	shortcutData: [],

	// public params
	device_id: 'xxx',
	access_id: 'dsdad',
	casaos_lang: 'zh',
	notImportList: [],
}
export default state
