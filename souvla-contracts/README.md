# SOUVLA + Souvla Bar contracts

The SOUVLA token and the Souvla Bar (xSOUVLA) staking contract used by the `/bar` page.
The original versions ran on Kovan, which was shut down in 2023; these are redeployed on **Sepolia**.

- `SouvlaToken` — ERC-20 `SOUVLA`, mintable by the owner.
- `SouvlaBar` — stake SOUVLA, receive `xSOUVLA`. SOUVLA sent to the bar (fees) raises the
  xSOUVLA:SOUVLA ratio, which the UI reads on-chain via `ratio()`.

## Test

```bash
cd souvla-contracts
npm install
npx hardhat test
```

## Deploy to Sepolia

1. Use a wallet with some Sepolia ETH (any Sepolia faucet). A throwaway wallet is fine.
2. `cp .env.example .env` and set `PRIVATE_KEY` (never commit `.env`).
3. `npm run deploy:sepolia`

The script deploys both contracts, mints 1,000,000 SOUVLA to the deployer, stakes 1,000 in the
bar and sends 250 as simulated fees, so the rate starts at 1 xSOUVLA = 1.25 SOUVLA.
Addresses are written to `deployments/sepolia.json`.

## Connect the site

In Vercel → Project → Settings → Environment Variables, set:

- `NEXT_PUBLIC_SOUVLA_ADDRESS` = the SOUVLA address
- `NEXT_PUBLIC_SOUVLA_BAR_ADDRESS` = the Souvla Bar address
- optional `NEXT_PUBLIC_SEPOLIA_RPC_URL` (defaults to a public Sepolia RPC)

Then redeploy. (Or paste the addresses into `src/config/souvla.ts`.)
