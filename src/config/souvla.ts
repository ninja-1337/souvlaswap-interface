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

// SouvlaSwap DEX on Sepolia (UniswapV2 factory + router), deployed Dec 23, 2026.
export const SOUVLA_FACTORY_SEPOLIA = process.env.NEXT_PUBLIC_SOUVLA_FACTORY_ADDRESS || '0x1660C7058dEfF2F17DA990A34F6FF0bC3603B2d2'
export const SOUVLA_ROUTER_SEPOLIA = process.env.NEXT_PUBLIC_SOUVLA_ROUTER_ADDRESS || '0x59BFC5c42F5D80383b10adA88769316A3E29fc79'
// keccak256 of the UniswapV2Pair creation code, used to compute pair addresses
export const SOUVLA_PAIR_INIT_CODE_HASH = '0x96e8ac4277198ff8b6f785478aa9a39f403cb768dd02cbee326c3e7da348845f'
export const SOUVLA_DEX_DEPLOYED = Boolean(SOUVLA_FACTORY_SEPOLIA && SOUVLA_ROUTER_SEPOLIA)

export const WETH_SEPOLIA = '0xfFf9976782d46CC05630D1f6eBAb18b2324d6B14'
export const MULTICALL_SEPOLIA = '0xcA11bde05977b3631167028862bE2a173976CA11'

const LOGO = 'https://raw.githubusercontent.com/ninja-1337/souvlaswap-interface/master/public/images/logo.png'

// Token list entries for Sepolia, merged into the default token list
export const SEPOLIA_TOKENS = [
  {
    chainId: SEPOLIA_CHAIN_ID,
    address: SOUVLA_SEPOLIA,
    name: 'SouvlaToken',
    symbol: 'SOUVLA',
    decimals: 18,
    logoURI: LOGO,
  },
  {
    chainId: SEPOLIA_CHAIN_ID,
    address: SOUVLA_BAR_SEPOLIA,
    name: 'SouvlaBar',
    symbol: 'xSOUVLA',
    decimals: 18,
    logoURI: LOGO,
  },
  {
    chainId: SEPOLIA_CHAIN_ID,
    address: WETH_SEPOLIA,
    name: 'Wrapped Ether',
    symbol: 'WETH',
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/sushiswap/icons/master/token/eth.jpg',
  },
]
