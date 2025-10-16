import { createBaseAccountSDK } from '@base-org/account';
import { baseSepolia } from 'viem/chains';

export const sdk = createBaseAccountSDK({
  appName: 'Space Shooter Base',
  appLogoUrl: 'https://base.org/logo.png',
  appChainIds: [baseSepolia.id],
});

export const provider = sdk.getProvider();
