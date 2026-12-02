import { createClient } from '@neondatabase/neon-js'
import { BetterAuthReactAdapter } from '@neondatabase/neon-js/auth/react/adapters'

const authUrl = import.meta.env.VITE_NEON_AUTH_URL as string | undefined
const dataApiUrl = import.meta.env.VITE_NEON_DATA_API_URL as string | undefined

/**
 * Cloud features (Google sign-in + private notes) only work when both Neon
 * endpoints are configured. The site keeps working read-only without them.
 */
export const isCloudConfigured = Boolean(authUrl && dataApiUrl)

export const neon = isCloudConfigured
  ? createClient({
      auth: {
        url: authUrl as string,
        adapter: BetterAuthReactAdapter(),
      },
      dataApi: {
        url: dataApiUrl as string,
      },
    })
  : null

export type NeonClient = NonNullable<typeof neon>
