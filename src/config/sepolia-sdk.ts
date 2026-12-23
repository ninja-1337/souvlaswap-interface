// Register Sepolia in both SDKs the app uses (souvlaswap-core-sdk and @sushiswap/core-sdk).
// Neither knows Sepolia, and the app looks up factories, routers, WETH, multicall and tokens
// in their per-chain maps. The maps are plain objects, so we add Sepolia entries at startup.
import * as SushiSDK from '@sushiswap/core-sdk'
import * as SouvlaSDK from 'souvlaswap-core-sdk'

import {
  MULTICALL_SEPOLIA,
  SEPOLIA_CHAIN_ID,
  SOUVLA_BAR_SEPOLIA,
  SOUVLA_FACTORY_SEPOLIA,
  SOUVLA_PAIR_INIT_CODE_HASH,
  SOUVLA_ROUTER_SEPOLIA,
  SOUVLA_SEPOLIA,
  WETH_SEPOLIA,
} from './souvla'

const S = SEPOLIA_CHAIN_ID

function register(sdk: any) {
  if (sdk.ChainId && sdk.ChainId[S] === undefined) {
    sdk.ChainId.SEPOLIA = S
    sdk.ChainId[S] = 'SEPOLIA'
  }
  const set = (name: string, value: any) => {
    if (sdk[name] && value) sdk[name][S] = value
  }
  set('FACTORY_ADDRESS', SOUVLA_FACTORY_SEPOLIA)
  set('ROUTER_ADDRESS', SOUVLA_ROUTER_SEPOLIA)
  set('INIT_CODE_HASH', SOUVLA_PAIR_INIT_CODE_HASH)
  set('WNATIVE_ADDRESS', WETH_SEPOLIA)
  set('WETH9_ADDRESS', WETH_SEPOLIA)
  set('MULTICALL2_ADDRESS', MULTICALL_SEPOLIA)
  set('SUSHI_ADDRESS', SOUVLA_SEPOLIA)
  set('BAR_ADDRESS', SOUVLA_BAR_SEPOLIA)

  const weth = new sdk.Token(S, WETH_SEPOLIA, 18, 'WETH', 'Wrapped Ether')
  set('WETH9', weth)
  set('WNATIVE', weth)
  set('SUSHI', new sdk.Token(S, SOUVLA_SEPOLIA, 18, 'SOUVLA', 'SouvlaToken'))
  if (sdk.NATIVE && sdk.Ether) sdk.NATIVE[S] = sdk.Ether.onChain(S)
}

register(SouvlaSDK)
register(SushiSDK)

export {}
