// Temporary one-off page: deploys SOUVLA and the Souvla Bar to Sepolia from the connected wallet.
// Remove after deploying.
import { Contract, ContractFactory } from '@ethersproject/contracts'
import { Web3Provider } from '@ethersproject/providers'
import { formatUnits, parseEther } from '@ethersproject/units'
import Container from 'app/components/Container'
import ARTIFACTS from 'app/features/souvla-bar/artifacts.json'
import React, { useState } from 'react'

const SEPOLIA_HEX = '0xaa36a7'
// Deployed on the first attempt (Dec 23, 2026); reused so it isn't deployed twice
const EXISTING_SOUVLA = '0x399eE38451d868ceFf485B30aD94dc4a147b6E4A'

async function getSigner() {
  const eth = (window as any).ethereum
  if (!eth) throw new Error('No browser wallet found')
  await eth.request({ method: 'eth_requestAccounts' })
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
          rpcUrls: ['https://ethereum-sepolia-rpc.publicnode.com'],
          blockExplorerUrls: ['https://sepolia.etherscan.io'],
        },
      ],
    })
  }
  const provider = new Web3Provider(eth, 'any')
  const { chainId } = await provider.getNetwork()
  if (chainId !== 11155111) throw new Error(`Wallet is on chain ${chainId}, not Sepolia`)
  return provider.getSigner()
}

export default function DeploySouvla() {
  const [log, setLog] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [addresses, setAddresses] = useState<{ souvla?: string; bar?: string }>({})
  const add = (line: string) => setLog((l) => [...l, line])

  const deploy = async () => {
    setBusy(true)
    setLog([])
    try {
      const signer = await getSigner()
      const me = await signer.getAddress()
      add(`Deployer: ${me}`)
      add(`Balance: ${formatUnits(await signer.getBalance(), 18)} Sepolia ETH`)

      const tokenFactory = new ContractFactory(ARTIFACTS.SouvlaToken.abi, ARTIFACTS.SouvlaToken.bytecode, signer)
      let souvla: Contract
      if (EXISTING_SOUVLA) {
        souvla = tokenFactory.attach(EXISTING_SOUVLA)
        add(`1/3 Using the SOUVLA already deployed at ${EXISTING_SOUVLA}`)
      } else {
        add('1/3 Deploying SOUVLA… confirm in your wallet')
        souvla = await tokenFactory.deploy(me)
        await souvla.deployed()
      }
      add(`SOUVLA: ${souvla.address}`)
      setAddresses((a) => ({ ...a, souvla: souvla.address }))

      add('2/3 Deploying Souvla Bar… confirm in your wallet')
      const bar = await new ContractFactory(ARTIFACTS.SouvlaBar.abi, ARTIFACTS.SouvlaBar.bytecode, signer).deploy(
        souvla.address
      )
      await bar.deployed()
      add(`Souvla Bar: ${bar.address}`)
      setAddresses((a) => ({ ...a, bar: bar.address }))

      add('3/3 Minting 1,000,000 SOUVLA to you… confirm in your wallet')
      await (await souvla.mint(me, parseEther('1000000'))).wait()
      add('Done.')
    } catch (err: any) {
      console.error(err)
      add(`Error: ${err?.message || err}`)
    }
    setBusy(false)
  }

  const seed = async () => {
    if (!addresses.souvla || !addresses.bar) return
    setBusy(true)
    try {
      const signer = await getSigner()
      const souvla = new ContractFactory(ARTIFACTS.SouvlaToken.abi, '0x', signer).attach(addresses.souvla)
      const bar = new ContractFactory(ARTIFACTS.SouvlaBar.abi, '0x', signer).attach(addresses.bar)
      add('Seed 1/3 Approve… confirm in your wallet')
      await (await souvla.approve(addresses.bar, parseEther('1000'))).wait()
      add('Seed 2/3 Stake 1,000 SOUVLA… confirm in your wallet')
      await (await bar.enter(parseEther('1000'))).wait()
      add('Seed 3/3 Send 250 SOUVLA to the bar as fees… confirm in your wallet')
      await (await souvla.transfer(addresses.bar, parseEther('250'))).wait()
      add(`Rate: 1 xSOUVLA = ${formatUnits(await bar.ratio(), 18)} SOUVLA`)
    } catch (err: any) {
      console.error(err)
      add(`Error: ${err?.message || err}`)
    }
    setBusy(false)
  }

  return (
    <Container maxWidth="2xl" className="py-12">
      <h1 className="mb-4 text-2xl font-bold text-high-emphesis">Deploy SOUVLA + Souvla Bar to Sepolia</h1>
      <p className="mb-6 text-secondary">
        Three transactions from your connected wallet. Each one needs your confirmation in the wallet.
      </p>
      <div className="flex gap-3">
        <button
          id="deploy-souvla"
          disabled={busy}
          onClick={deploy}
          className="px-5 py-3 font-bold rounded bg-blue text-high-emphesis disabled:opacity-50"
        >
          Deploy
        </button>
        <button
          id="seed-souvla"
          disabled={busy || !addresses.bar}
          onClick={seed}
          className="px-5 py-3 font-bold rounded bg-dark-700 text-high-emphesis disabled:opacity-50"
        >
          Seed the bar (optional)
        </button>
      </div>
      <pre id="deploy-log" className="p-4 mt-6 text-sm whitespace-pre-wrap rounded bg-dark-900 text-high-emphesis">
        {log.join('\n') || 'Not started.'}
      </pre>
    </Container>
  )
}
