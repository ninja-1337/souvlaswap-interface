import Container from 'app/components/Container'
import { SEPOLIA_CHAIN_ID, SOUVLA_DEX_DEPLOYED } from 'app/config/souvla'
import { useActiveWeb3React } from 'app/services/web3'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { FC, useState } from 'react'

// Pages that work on Sepolia. Everything else (swap, pools, farms) relies on SDK data
// that has no Sepolia entries, so show a notice instead of crashing.
const SEPOLIA_PAGES = ['/bar', '/stake', '/portfolio', '/404', '/500', '/_error']
// Swap and liquidity pages work once the SouvlaSwap factory/router are deployed on Sepolia
const DEX_PAGES = ['/legacy/swap', '/legacy/add', '/legacy/remove', '/legacy/find', '/legacy/pool']

const switchToEthereum = async () => {
  const eth = (window as any).ethereum
  if (!eth) return
  try {
    await eth.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: '0x1' }] })
  } catch (e) {
    console.error(e)
  }
}

const SepoliaGuard: FC = ({ children }) => {
  const { chainId } = useActiveWeb3React()
  const { pathname } = useRouter()
  const [switching, setSwitching] = useState(false)

  const allowed = [...SEPOLIA_PAGES, ...(SOUVLA_DEX_DEPLOYED ? DEX_PAGES : [])]
  if (chainId !== SEPOLIA_CHAIN_ID || allowed.some((p) => pathname.startsWith(p))) {
    return <>{children}</>
  }

  return (
    <Container maxWidth="xl" className="py-16">
      <div className="flex flex-col gap-4 p-8 text-center rounded bg-dark-900">
        <h1 className="text-xl font-bold text-high-emphesis">Not available on Sepolia yet</h1>
        <p className="text-secondary">
          On Sepolia, SouvlaSwap currently runs the Souvla Bar (xSOUVLA staking). Switch your wallet to Ethereum to use
          this page, or head to the Bar.
        </p>
        <div className="flex justify-center gap-3 mt-2">
          <Link href="/bar" passHref={true}>
            <a className="px-5 py-3 font-bold rounded bg-gradient-to-r from-pink-red to-light-brown text-high-emphesis">
              Go to the Souvla Bar
            </a>
          </Link>
          <button
            disabled={switching}
            onClick={async () => {
              setSwitching(true)
              await switchToEthereum()
              setSwitching(false)
            }}
            className="px-5 py-3 font-bold rounded bg-dark-700 text-high-emphesis disabled:opacity-50"
          >
            Switch to Ethereum
          </button>
        </div>
      </div>
    </Container>
  )
}

export default SepoliaGuard
