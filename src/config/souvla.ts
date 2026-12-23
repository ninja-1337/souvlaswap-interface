// SOUVLA token and Souvla Bar (xSOUVLA) on Sepolia.
// The original contracts lived on Kovan, which was shut down in 2023.
// Deploy with souvla-contracts/ (see its README), then either paste the addresses here
// or set NEXT_PUBLIC_SOUVLA_ADDRESS / NEXT_PUBLIC_SOUVLA_BAR_ADDRESS in Vercel.

export const SEPOLIA_CHAIN_ID = 11155111

export const SEPOLIA_RPC_URL = process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || 'https://ethereum-sepolia-rpc.publicnode.com'

export const SEPOLIA_EXPLORER = 'https://sepolia.etherscan.io'

export const SOUVLA_SEPOLIA = process.env.NEXT_PUBLIC_SOUVLA_ADDRESS || ''

export const SOUVLA_BAR_SEPOLIA = process.env.NEXT_PUBLIC_SOUVLA_BAR_ADDRESS || ''

export const SOUVLA_BAR_DEPLOYED = Boolean(SOUVLA_SEPOLIA && SOUVLA_BAR_SEPOLIA)
