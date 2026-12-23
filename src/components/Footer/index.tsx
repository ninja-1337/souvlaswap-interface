import { t } from '@lingui/macro'
import { useLingui } from '@lingui/react'
import Typography from 'app/components/Typography'
import { Feature } from 'app/enums'
import { featureEnabled } from 'app/functions'
import { useActiveWeb3React } from 'app/services/web3'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import Container from '../Container'

const GITHUB_URL = 'https://github.com/ninja-1337/souvlaswap-interface'

const linkClass = 'text-low-emphesis hover:text-high-emphesis'

const Footer = () => {
  const { chainId } = useActiveWeb3React()
  const { i18n } = useLingui()

  return (
    <div className="z-10 w-full py-20 mt-20">
      <Container maxWidth="7xl" className="px-6 mx-auto">
        <div className="grid grid-cols-2 gap-10 pt-8 border-t md:grid-cols-3 xs:px-6 border-dark-900">
          <div className="flex flex-col col-span-2 gap-3 md:col-span-1">
            <div className="flex items-center justify-start gap-2">
              <div className="">
                <Image
                  src="/images/logo-icon.png"
                  unoptimized
                  alt="SouvlaSwap logo"
                  width="32px"
                  height="32px"
                  className="rounded-lg"
                />
              </div>
              <Typography variant="h2" weight={700} className="tracking-[0.02em] scale-y-90 hover:text-high-emphesis">
                SouvlaSwap
              </Typography>
            </div>
            <Typography variant="xs" className="text-low-emphesis">
              {i18n._(t`A decentralized exchange with liquidity pools, farms and xSOUVLA staking.`)}
            </Typography>
          </div>
          <div className="flex flex-col gap-1 md:text-right">
            <Typography variant="xs" weight={700} className="mt-2.5 hover:text-high-emphesis">
              {i18n._(t`Products`)}
            </Typography>
            <Link href="/swap" passHref={true}>
              <Typography variant="xs" className={linkClass}>
                {i18n._(t`Swap`)}
              </Typography>
            </Link>
            <Link
              href={featureEnabled(Feature.TRIDENT, chainId || 1) ? '/trident/pools' : '/legacy/pools'}
              passHref={true}
            >
              <Typography variant="xs" className={linkClass}>
                {i18n._(t`Liquidity Pools`)}
              </Typography>
            </Link>
            <Link href="/farm" passHref={true}>
              <Typography variant="xs" className={linkClass}>
                {i18n._(t`Farms`)}
              </Typography>
            </Link>
            <Link href="/bar" passHref={true}>
              <Typography variant="xs" className={linkClass}>
                {i18n._(t`Stake xSOUVLA`)}
              </Typography>
            </Link>
          </div>
          <div className="flex flex-col gap-1 text-right">
            <Typography variant="xs" weight={700} className="mt-2.5 hover:text-high-emphesis">
              {i18n._(t`Developers`)}
            </Typography>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer">
              <Typography variant="xs" className={linkClass}>
                {i18n._(t`GitHub`)}
              </Typography>
            </a>
            <a href={`${GITHUB_URL}/tree/master/souvla-contracts`} target="_blank" rel="noreferrer">
              <Typography variant="xs" className={linkClass}>
                {i18n._(t`Contracts`)}
              </Typography>
            </a>
          </div>
        </div>
      </Container>
    </div>
  )
}

export default Footer
