import 'server-only'
import { getPrivyClient } from '../lib/privy'
import { User } from '@privy-io/server-auth'

const privy = getPrivyClient()

/**
 * Fetches a user from Privy by privy user id.
 * If the user does not have a smart wallet address, it creates one.
 * Returns the Privy user object.
 */
export async function getOrImportUser(privyUserId: string): Promise<User> {
  if (!privyUserId) {
    throw new Error('No privyUserId provided')
  }

  let privyUser: User
  try {
    privyUser = await privy.getUserById(privyUserId)
  } catch (error) {
    console.error('[getOrImportUser] Error fetching user from Privy:', error)
    throw error
  }

  if (!privyUser.smartWallet?.address) {
    try {
      privyUser = await privy.createWallets({
        userId: privyUser.id,
        createEthereumSmartWallet: true,
        createEthereumWallet: true,
        wallets: [{ chainType: 'ethereum', policyIds: [] }],
      })
    } catch (error) {
      console.error('[getOrImportUser] Error creating smart wallet:', error)
      throw error
    }
  }

  return privyUser
}
