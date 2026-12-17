const { ethers } = require('ethers');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question(
  'Paste your Core recovery phrase (12 or 24 words) and press Enter: ',
  (mnemonic) => {
    try {
      const wallet = ethers.Wallet.fromMnemonic(mnemonic.trim());
      console.log('\n================ DERIVED WALLET ================');
      console.log('Address :', wallet.address);
      console.log('PrivKey :', wallet.privateKey);
      console.log('================================================\n');
      console.log('Copy the PrivKey (starts with 0x) into web3/.env as PRIVATE_KEY');
      console.log('Never share this phrase or key with anyone.');
    } catch (e) {
      console.error('\nInvalid mnemonic:', e.message);
    }
    rl.close();
  }
);
