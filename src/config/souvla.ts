// SOUVLA token and Souvla Bar (xSOUVLA) on Sepolia.
// The original contracts lived on Kovan, which was shut down in 2023.
// Deployed to Sepolia on Dec 23, 2026. NEXT_PUBLIC_SOUVLA_ADDRESS / NEXT_PUBLIC_SOUVLA_BAR_ADDRESS
// override these if you redeploy.

export const SEPOLIA_CHAIN_ID = 11155111

export const SEPOLIA_RPC_URL = process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || 'https://ethereum-sepolia-rpc.publicnode.com'

export const SEPOLIA_EXPLORER = 'https://sepolia.etherscan.io'

export const SOUVLA_SEPOLIA = process.env.NEXT_PUBLIC_SOUVLA_ADDRESS || '0x399eE38451d868ceFf485B30aD94dc4a147b6E4A'

export const SOUVLA_BAR_SEPOLIA = process.env.NEXT_PUBLIC_SOUVLA_BAR_ADDRESS || '0x0F7aeB7fdaC57a9A4Cc42Db3341f149443Aad728'

export const SOUVLA_BAR_DEPLOYED = Boolean(SOUVLA_SEPOLIA && SOUVLA_BAR_SEPOLIA)
