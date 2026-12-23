// Temporary one-off page: deploys the SouvlaSwap DEX (UniswapV2 factory + router) to Sepolia and
// seeds a SOUVLA/ETH pool from the connected wallet. Each step is saved, so it resumes after a
// failure without redeploying. Remove after use.
import { BigNumber } from '@ethersproject/bignumber'
import { Contract, ContractFactory } from '@ethersproject/contracts'
import { Web3Provider } from '@ethersproject/providers'
import { formatEther, parseEther } from '@ethersproject/units'
import Container from 'app/components/Container'
import { SOUVLA_SEPOLIA } from 'app/config/souvla'
import ART from 'app/features/souvla-bar/dex-artifacts.json'
import React, { useEffect, useState } from 'react'

const SEPOLIA_HEX = '0xaa36a7'
const WETH = '0xfFf9976782d46CC05630D1f6eBAb18b2324d6B14'
const STORE = 'souvla-dex-deploy'
const ERC20 = ['function approve(address,uint256) returns (bool)', 'function allowance(address,address) view returns (uint256)']

type Saved = { factory?: string; router?: string; pool?: string }
const load = (): Saved => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || '{}')
  } catch {
    return {}
  }
}
const save = (s: Saved) => {
  try {
    localStorage.setItem(STORE, JSON.stringify(s))
  } catch {}
}

async function getSigner() {
  const eth = (window as any).ethereum
  if (!eth) throw new Error('No browser wallet found')
  await eth.request({ method: 'eth_requestAccounts' })
  await eth.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: SEPOLIA_HEX }] })
  const provider = new Web3Provider(eth, 'any')
  const { chainId } = await provider.getNetwork()
  if (chainId !== 11155111) throw new Error(`Wallet is on chain ${chainId}, not Sepolia`)
  return provider.getSigner()
}

export default function DeployDex() {
  const [saved, setSaved] = useState<Saved>({})
  const [log, setLog] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [souvlaAmount, setSouvlaAmount] = useState('100000')
  const [ethAmount, setEthAmount] = useState('0.005')
  const add = (l: string) => setLog((x) => [...x, l])
  const update = (s: Saved) => {
    setSaved(s)
    save(s)
  }
  useEffect(() => setSaved(load()), [])

  const run = async (estimateOnly: boolean) => {
    setBusy(true)
    if (!estimateOnly) setLog([])
    try {
      const signer = await getSigner()
      const me = await signer.getAddress()
      const balance = await signer.getBalance()
      const gasPrice = await signer.getGasPrice()
      const factoryF = new ContractFactory(ART.Factory.abi, ART.Factory.bytecode, signer)
      const routerF = new ContractFactory(ART.Router.abi, ART.Router.bytecode, signer)
      let s = load()

      if (estimateOnly) {
        let gas = BigNumber.from(0)
        if (!s.factory) gas = gas.add(await signer.estimateGas(factoryF.getDeployTransaction(me)))
        if (!s.router) gas = gas.add(BigNumber.from(4_700_000))
        if (!s.pool) gas = gas.add(BigNumber.from(2_900_000))
        const cost = gas.mul(gasPrice)
        add(
          `Gas price ${(gasPrice.toNumber() / 1e9).toFixed(2)} gwei. Estimated cost ~${Number(formatEther(cost)).toFixed(
            4
          )} ETH + ${ethAmount} ETH liquidity. Balance ${Number(formatEther(balance)).toFixed(4)} ETH.`
        )
        setBusy(false)
        return
      }

      add(`Deployer ${me}, balance ${Number(formatEther(balance)).toFixed(4)} Sepolia ETH`)
      if (!s.factory) {
        add('1/4 Deploying factory… confirm in your wallet')
        const f = await factoryF.deploy(me)
        await f.deployed()
        s = { ...s, factory: f.address }
        update(s)
      }
      add(`Factory: ${s.factory}`)

      if (!s.router) {
        add('2/4 Deploying router… confirm in your wallet')
        const r = await routerF.deploy(s.factory, WETH)
        await r.deployed()
        s = { ...s, router: r.address }
        update(s)
      }
      add(`Router: ${s.router}`)

      if (!s.pool) {
        const souvla = new Contract(SOUVLA_SEPOLIA, ERC20, signer)
        const amount = parseEther(souvlaAmount)
        if ((await souvla.allowance(me, s.router)).lt(amount)) {
          add('3/4 Approving SOUVLA for the router… confirm in your wallet')
          await (await souvla.approve(s.router, amount)).wait()
        }
        add(`4/4 Creating the SOUVLA/ETH pool with ${souvlaAmount} SOUVLA + ${ethAmount} ETH… confirm in your wallet`)
        const router = routerF.attach(s.router as string)
        const deadline = Math.floor(Date.now() / 1000) + 1800
        await (
          await router.addLiquidityETH(SOUVLA_SEPOLIA, amount, 0, 0, me, deadline, { value: parseEther(ethAmount) })
        ).wait()
        const pair = await factoryF.attach(s.factory as string).getPair(SOUVLA_SEPOLIA, WETH)
        s = { ...s, pool: pair }
        update(s)
      }
      add(`SOUVLA/ETH pool: ${s.pool}`)
      add('Done.')
    } catch (err: any) {
      console.error(err)
      add(`Error: ${err?.message || err}`)
    }
    setBusy(false)
  }

  return (
    <Container maxWidth="2xl" className="py-12">
      <h1 className="mb-4 text-2xl font-bold text-high-emphesis">Deploy the SouvlaSwap DEX to Sepolia</h1>
      <p className="mb-4 text-secondary">
        Factory, router, then a SOUVLA/ETH pool. Each transaction needs your confirmation in the wallet. Finished steps
        are remembered, so you can run it again after a failure.
      </p>
      <div className="flex gap-4 mb-4 text-sm text-secondary">
        <label className="flex flex-col gap-1">
          SOUVLA for the pool
          <input
            id="souvla-amount"
            value={souvlaAmount}
            onChange={(e) => setSouvlaAmount(e.target.value)}
            className="px-3 py-2 rounded bg-dark-800 text-high-emphesis"
          />
        </label>
        <label className="flex flex-col gap-1">
          ETH for the pool
          <input
            id="eth-amount"
            value={ethAmount}
            onChange={(e) => setEthAmount(e.target.value)}
            className="px-3 py-2 rounded bg-dark-800 text-high-emphesis"
          />
        </label>
      </div>
      <div className="flex gap-3">
        <button
          id="estimate-dex"
          disabled={busy}
          onClick={() => run(true)}
          className="px-5 py-3 font-bold rounded bg-dark-700 text-high-emphesis disabled:opacity-50"
        >
          Check cost
        </button>
        <button
          id="deploy-dex"
          disabled={busy}
          onClick={() => run(false)}
          className="px-5 py-3 font-bold rounded bg-blue text-high-emphesis disabled:opacity-50"
        >
          Deploy
        </button>
      </div>
      <pre id="dex-saved" className="p-4 mt-6 text-sm whitespace-pre-wrap rounded bg-dark-900 text-secondary">
        {JSON.stringify(saved, null, 2)}
      </pre>
      <pre id="dex-log" className="p-4 mt-4 text-sm whitespace-pre-wrap rounded bg-dark-900 text-high-emphesis">
        {log.join('\n') || 'Not started.'}
      </pre>
    </Container>
  )
}
