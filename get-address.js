const { createWalletClient, http } = require('viem');
const { baseSepolia } = require('viem/chains');
const { privateKeyToAccount } = require('viem/accounts');

const privateKey = '0xde10a18d8979d14b3feffbe843670091de17c71ba980571482b69c249d53b736';
const account = privateKeyToAccount(privateKey);

console.log('=== YOUR SPENDER WALLET ===');
console.log('Address:', account.address);
console.log('\nUpdate your .env.local with:');
console.log('SPENDER_PRIVATE_KEY=0xde10a18d8979d14b3feffbe843670091de17c71ba980571482b69c249d53b736');
console.log('NEXT_PUBLIC_SPENDER_ADDRESS=' + account.address);
