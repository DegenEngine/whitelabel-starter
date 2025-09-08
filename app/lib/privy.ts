import {
	PrivyClient,
	AuthTokenClaims,
	User as PrivyUser,
} from '@privy-io/server-auth'

function createPrivyClient(): PrivyClient {
	const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID
	const appSecret = process.env.PRIVY_APP_SECRET

	if (!appId) {
		throw new Error(
			'NEXT_PUBLIC_PRIVY_APP_ID is not defined. Please check your environment variables.'
		)
	}

	if (!appSecret) {
		throw new Error(
			'PRIVY_APP_SECRET is not defined. Please check your environment variables.'
		)
	}

	try {
		const client = new PrivyClient(appId, appSecret)
		return client
	} catch (error) {
		console.error('[Privy Init] Failed to initialize Privy client:', error)
		throw error
	}
}

let privyInstance: PrivyClient | null = null

export function getPrivyClient(): PrivyClient {
	if (!privyInstance) {
		privyInstance = createPrivyClient()
	}
	return privyInstance
}

export const privy = getPrivyClient()

/**
 * @title verifyPrivyAuthToken
 * @description Verifies a Privy auth token and returns the claims if valid, or null if invalid.
 * @param {string | null} authToken - The Authorization header value ("Bearer ...")
 * @returns {Promise<AuthTokenClaims | null>} The decoded claims, or null if invalid
 */
export const verifyPrivyAuthToken = async (
	authToken: string | null
): Promise<AuthTokenClaims | null> => {
	try {
		if (!authToken) return null
		const token = authToken.replace('Bearer ', '')
		if (!token || token === 'undefined') return null
		const client = getPrivyClient()
		return await client.verifyAuthToken(token)
	} catch (error) {
		console.error('Error verifying Privy auth token', error)
		return null
	}
}

/**
 * @title verifyPrivyIdToken
 * @description Verifies a Privy ID token and returns the user if valid, or throws an error if invalid.
 * @param {string} idToken - The Privy ID token to verify
 * @returns {Promise<PrivyUser | null>} The Privy user object if valid, or throws error if invalid
 */

export const verifyPrivyIdToken = async (
	idToken: string
): Promise<PrivyUser | null> => {
	try {
		const client = getPrivyClient()
		return await client.getUser({ idToken })
	} catch (error) {
		console.error(
			{ error: error },
			'verifyPrivyIdToken: error validating privy user'
		)
		throw error
	}
}

/**
 * @title getPrivyUser
 * @description Gets a Privy user by ID token
 * @param {string} idToken - The Privy ID token to get the user for
 * @returns {Promise<PrivyUser | null>} The Privy user object if valid, or throws error if invalid
 */
export const getPrivyUserById = async (
	userId: string
): Promise<PrivyUser | null> => {
	try {
		const client = getPrivyClient()
		return await client.getUserById(userId)
	} catch (error) {
		console.error({ error: error }, 'getPrivyUser: error getting privy user')
		throw error
	}
}
