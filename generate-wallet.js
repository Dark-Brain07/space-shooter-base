const crypto = require('crypto');

const privateKey = '0x' + crypto.randomBytes(32).toString('hex');
const { privateKeyToAccount } = require('viem/accounts');
const account = privateKeyToAccount(privateKey);

console.log('=== SPENDER WALLET ===');
console.log('Private Key:', privateKey);
console.log('Address:', account.address);
console.log('\nAdd these to your .env.local file:');
console.log(`SPENDER_PRIVATE_KEY=${privateKey}`);
console.log(`NEXT_PUBLIC_SPENDER_ADDRESS=${account.address}`);
