import { BigNumber } from '@ethersproject/bignumber'
import { MaxUint256 } from '@ethersproject/constants'
import { Contract } from '@ethersproject/contracts'
import { JsonRpcProvider, Web3Provider } from '@ethersproject/providers'
import { formatUnits, parseUnits } from '@ethersproject/units'
import {
  SEPOLIA_CHAIN_ID,
  SEPOLIA_RPC_URL,
  SOUVLA_BAR_DEPLOYED,
  SOUVLA_BAR_SEPOLIA,
  SOUVLA_SEPOLIA,
} from 'app/config/souvla'
import { useCallback, useEffect, useMemo, useState } from 'react'

const ERC20_ABI = [
  'function balanceOf(address) view returns (uint256)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function totalSupply() view returns (uint256)',
]

const BAR_ABI = [
  ...ERC20_ABI,
  'function ratio() view returns (uint256)',
  'function enter(uint256 amount)',
  'function leave(uint256 shares)',
]

const SEPOLIA_HEX = '0xaa36a7'
const POLL_MS = 15_000

export interface SouvlaBarState {
  deployed: boolean
  ratio?: number
  totalStaked?: string
  souvlaBalance?: BigNumber
  xSouvlaBalance?: BigNumber
  allowance?: BigNumber
  error?: string
}

let readProvider: JsonRpcProvider | undefined
function getReadProvider() {
  if (!readProvider) readProvider = new JsonRpcProvider(SEPOLIA_RPC_URL, SEPOLIA_CHAIN_ID)
  return readProvider
}

async function getSepoliaSigner() {
  const eth = (typeof window !== 'undefined' && (window as any).ethereum) || undefined
  if (!eth) throw new Error('No browser wallet found')
  try {
    await eth.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: SEPOLIA_HEX }] })
  } catch (err: any) {
    if (err?.code !== 4902) throw err
    await eth.request({
      method: 'wallet_addEthereumChain',
      params: [
        {
          chainId: SEPOLIA_HEX,
          chainName: 'Sepolia',
          nativeCurrency: { name: 'Sepolia Ether', symbol: 'ETH', decimals: 18 },
          rpcUrls: [SEPOLIA_RPC_URL],
          blockExplorerUrls: ['https://sepolia.etherscan.io'],
        },
      ],
    })
  }
  // 'any' lets ethers follow the network switch we just made
  return new Web3Provider(eth, 'any').getSigner()
}

export const parseSouvla = (value: string): BigNumber | undefined => {
  try {
    const parsed = parseUnits(value || '0', 18)
    return parsed.gt(0) ? parsed : undefined
  } catch {
    return undefined
  }
}

export const formatSouvla = (value?: BigNumber, digits = 4) =>
  value ? Number(formatUnits(value, 18)).toLocaleString(undefined, { maximumFractionDigits: digits }) : '-'

export default function useSouvlaBar(account?: string | null) {
  const [state, setState] = useState<SouvlaBarState>({ deployed: SOUVLA_BAR_DEPLOYED })
  const [nonce, setNonce] = useState(0)
  const refresh = useCallback(() => setNonce((n) => n + 1), [])

  const read = useMemo(() => {
    if (!SOUVLA_BAR_DEPLOYED) return undefined
    const provider = getReadProvider()
    return {
      souvla: new Contract(SOUVLA_SEPOLIA, ERC20_ABI, provider),
      bar: new Contract(SOUVLA_BAR_SEPOLIA, BAR_ABI, provider),
    }
  }, [])

  useEffect(() => {
    if (!read) return
    let cancelled = false
    const load = async () => {
      try {
        const [ratio, staked] = await Promise.all([read.bar.ratio(), read.souvla.balanceOf(SOUVLA_BAR_SEPOLIA)])
        const user = account
          ? await Promise.all([
              read.souvla.balanceOf(account),
              read.bar.balanceOf(account),
              read.souvla.allowance(account, SOUVLA_BAR_SEPOLIA),
            ])
          : undefined
        if (cancelled) return
        setState({
          deployed: true,
          ratio: Number(formatUnits(ratio, 18)),
          totalStaked: formatSouvla(staked, 0),
          souvlaBalance: user?.[0],
          xSouvlaBalance: user?.[1],
          allowance: user?.[2],
        })
      } catch (err) {
        console.error(err)
        if (!cancelled) setState((s) => ({ ...s, error: 'Could not reach Sepolia' }))
      }
    }
    load()
    const id = setInterval(load, POLL_MS)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [read, account, nonce])

  const send = useCallback(
    async (fn: (signer: any) => Promise<any>) => {
      const signer = await getSepoliaSigner()
      const tx = await fn(signer)
      await tx.wait()
      refresh()
    },
    [refresh]
  )

  const approve = useCallback(
    () => send((s) => new Contract(SOUVLA_SEPOLIA, ERC20_ABI, s).approve(SOUVLA_BAR_SEPOLIA, MaxUint256)),
    [send]
  )
  const enter = useCallback(
    (amount: BigNumber) => send((s) => new Contract(SOUVLA_BAR_SEPOLIA, BAR_ABI, s).enter(amount)),
    [send]
  )
  const leave = useCallback(
    (amount: BigNumber) => send((s) => new Contract(SOUVLA_BAR_SEPOLIA, BAR_ABI, s).leave(amount)),
    [send]
  )

  return { ...state, approve, enter, leave, refresh }
}
