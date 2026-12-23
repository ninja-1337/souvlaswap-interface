import { GlobeIcon, SwitchVerticalIcon } from '@heroicons/react/outline'
import { t } from '@lingui/macro'
import { useLingui } from '@lingui/react'
import { PoolIcon, WalletIcon } from 'app/components/Icon'
import { Feature } from 'app/enums'
import { featureEnabled } from 'app/functions'
import { useActiveWeb3React } from 'app/services/web3'
import { ReactNode, useMemo } from 'react'
import { SUSHI_ADDRESS, USDC_ADDRESS } from 'souvlaswap-core-sdk'

export interface MenuItemLeaf {
  key: string
  title: string
  link: string
  icon?: ReactNode
}

export interface MenuItemNode {
  key: string
  title: string
  items: MenuItemLeaf[]
  icon?: ReactNode
}

export type MenuItem = MenuItemLeaf | MenuItemNode
export type Menu = MenuItem[]

type UseMenu = () => Menu
const useMenu: UseMenu = () => {
  const { i18n } = useLingui()
  const { chainId, account } = useActiveWeb3React()

  return useMemo(() => {
    if (!chainId) return []

    // By default show just a swap button
    const tradeMenu: MenuItem = {
      key: 'swap',
      title: i18n._(t`Swap`),
      link: '/swap',
      icon: <SwitchVerticalIcon width={20} />,
    }

    const poolMenu = [
      {
        key: 'browse',
        title: i18n._(t`Browse`),
        link: '/pool',
      },
      {
        key: 'add-liquidity',
        title: i18n._(t`Add`),
        link: `/add/ETH/${USDC_ADDRESS[chainId] ?? SUSHI_ADDRESS[chainId]}`,
      },
      // {
      //   key: 'remove-liquidity',
      //   title: i18n._(t`Remove`),
      //   link: '/remove',
      // },
      {
        key: 'import',
        title: i18n._(t`Import`),
        link: '/find',
      },
    ]

    const exploreMenu: MenuItemLeaf[] = []
    exploreMenu.push({
      key: 'stake',
      title: i18n._(t`xSOUVLA`),
      link: '/bar',
    })

    // if (featureEnabled(Feature.MEOWSHI, chainId)) {
    //   exploreMenu.push({
    //     key: 'meowshi',
    //     title: i18n._(t`Meowshi`),
    //     link: '/tools/meowshi',
    //   })
    // }

    // if (featureEnabled(Feature.MEOWSHI, chainId)) {
    //   exploreMenu.push({
    //     key: 'yield',
    //     title: i18n._(t`Yield Strategies`),
    //     link: '/tools/inari',
    //   })
    // }

    const mainItems: Menu = [tradeMenu]

    if (poolMenu.length > 0)
      mainItems.push({
        key: 'pool',
        title: i18n._(t`Pool`),
        items: poolMenu,
        icon: <PoolIcon width={20} />,
      })

    if (exploreMenu.length > 0)
      mainItems.push({
        key: 'explore',
        title: i18n._(t`Explore`),
        items: exploreMenu,
        icon: <GlobeIcon width={20} />,
      })

    if (featureEnabled(Feature.LIQUIDITY_MINING, chainId)) {
      const farmItems = {
        key: 'farm',
        title: i18n._(t`Farm`),
        icon: <SwitchVerticalIcon width={20} className="rotate-90 filter" />,
        items: [
          {
            key: 'your-farms',
            title: i18n._(t`Your Farms`),
            link: '/farm?filter=portfolio',
          },
          {
            key: 'all-farms',
            title: i18n._(t`All Farms`),
            link: '/farm',
          },
        ],
      }
      mainItems.push(farmItems)
    }

    // if (featureEnabled(Feature.KASHI, chainId)) {
    //   mainItems.push({
    //     key: 'lending',
    //     title: i18n._(t`Lending`),
    //     icon: <SwitchVerticalIcon width={20} className="rotate-90 filter" />,
    //     items: [
    //       {
    //         key: 'lend',
    //         title: i18n._(t`Lend`),
    //         link: '/lend',
    //       },
    //       {
    //         key: 'borrow',
    //         title: i18n._(t`Borrow`),
    //         link: '/borrow',
    //       },
    //     ],
    //   })
    // }

    if (account) {
      mainItems.push({
        key: 'balances',
        title: i18n._(t`Portfolio`),
        link: `/portfolio/${account}`,
        icon: <WalletIcon width={20} />,
      })
    }

    return mainItems.filter((el) => Object.keys(el).length > 0)
  }, [account, chainId, i18n])
}

export default useMenu
