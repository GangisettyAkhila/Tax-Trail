import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { SupportedWallet, WalletId, WalletManager, WalletProvider } from '@txnlab/use-wallet-react'
import { SnackbarProvider } from 'notistack'
import { getAlgodConfigFromViteEnvironment, getKmdConfigFromViteEnvironment } from './utils/network/getAlgoClientConfigs'

// Layout & Pages
import { AppLayout } from './components/Layout/AppLayout'
import { OverviewPage } from './pages/OverviewPage'
import { ReceiptsPage } from './pages/ReceiptsPage'
import { StatementsPage } from './pages/StatementsPage'
import { VerifyPage } from './pages/VerifyPage'
import { ProofsPage } from './pages/ProofsPage'
import { SettingsPage } from './pages/SettingsPage'

let supportedWallets: SupportedWallet[]
if (import.meta.env.VITE_ALGOD_NETWORK === 'localnet') {
  const kmdConfig = getKmdConfigFromViteEnvironment()
  supportedWallets = [
    {
      id: WalletId.KMD,
      options: {
        baseServer: kmdConfig.server,
        token: String(kmdConfig.token),
        port: String(kmdConfig.port),
      },
    },
  ]
} else {
  supportedWallets = [
    { id: WalletId.PERA },
    { id: WalletId.LUTE, options: { siteName: 'TaxTrail' } },
  ]
}

export default function App() {
  const algodConfig = getAlgodConfigFromViteEnvironment()

  const walletManager = new WalletManager({
    wallets: supportedWallets,
    defaultNetwork: algodConfig.network,
    networks: {
      [algodConfig.network]: {
        algod: {
          baseServer: algodConfig.server,
          port: algodConfig.port,
          token: String(algodConfig.token),
        },
      },
    },
    options: {
      resetNetwork: true,
    },
  })

  return (
    <SnackbarProvider maxSnack={3}>
      <WalletProvider manager={walletManager}>
        <Router>
          <AppLayout>
            <Routes>
              <Route path="/" element={<OverviewPage />} />
              <Route path="/receipts" element={<ReceiptsPage />} />
              <Route path="/statements" element={<StatementsPage />} />
              <Route path="/verify" element={<VerifyPage />} />
              <Route path="/proofs" element={<ProofsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </AppLayout>
        </Router>
      </WalletProvider>
    </SnackbarProvider>
  )
}
