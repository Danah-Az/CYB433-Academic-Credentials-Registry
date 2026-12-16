# Academic Credentials Registry (CYB433 Project)

A decentralized Ethereum smart contract system designed to issue, verify, suspend, reinstate, and revoke official university degrees while preserving graduate privacy.

## Group Members
- **Student 1:** Danah Abdulaziz Alhejaili — 4453310 (Project Setup, Core Data Structures & System Architecture)
- **Student 2:** Dana Mohammed Aljehani — 4456451 (Access Control, University Management & Matrix)
- **Student 3:** Mona Mustafa Alshaikh — 4450824 (Credential Issuance, Privacy Design & Architecture Diagram)
- **Student 4:** Anjad Dhaifallah Alsuhaymi — 4455116 (Verification, Revocation & Industry Analysis)
- **Student 5:** Anfal Basim Barri — 4455123 (Credential Suspension/Reinstatement, Test Integration & Coverage)
- **Student 6:** Aram Nayyaf Alruwaythi — 4453447 (Security Controls, Slither Audit & Ownable2Step/Pausable)
- **Student 7:** Rinas Mohammed Aljehani — 4453921 (Batch Issuance & Gas Optimization)
- **Student 8:** Alaa Hassan Alqulayti — 4455238 (Sepolia Deployment, Scripts & Verification)

## Deployment Details
- **Network:** Ethereum Sepolia Testnet
- **Contract Address:** `0xEcbE790a0730D8FB994B79C641c48CA4Fac71120`
- **Verified Etherscan Link:** https://sepolia.etherscan.io/address/0xEcbE790a0730D8FB994B79C641c48CA4Fac71120#code
- **Deployer / Admin Address:** `0x1761E4ab4a8BCae9b29d8F4efd128a4d4Bc31e2C`

### Executed Write Transactions (Sepolia)
1. **Authorize University (`authorizeUniversity`):**
   - **Tx Hash:** `0x0344787a13489aae8f4a7a57b42f0d88e3600fd5d9f248774fc1e5399d120120`
2. **Issue Credential (`issueCredential`):**
   - **Credential ID:** `0xd5a8fefbe8ee6239fc72f3fa0ba58dc04efe483d5e9790c36993b62d25861875`
   - **Tx Hash:** `0x2f1a916bc8dadb292c8a6a7323d811e8f2896a446319af65f1f24928d45c5a60`
3. **Suspend Credential (`suspendCredential`):**
   - **Tx Hash:** `0x2540d78f30aac7fe9c87469c64ce10d5314c1502924b2aaddcdd4616ec598d8b`
   - **Post-Suspension Verification (`verifyCredential`):** `false`

## Setup & Execution
Create a local `.env` file in the project root based on `.env.example` (do not commit `.env` to Git):

```env
SEPOLIA_RPC_URL=your_sepolia_rpc_url
PRIVATE_KEY=your_wallet_private_key
ETHERSCAN_API_KEY=your_etherscan_api_key
```

Install dependencies, compile, test, deploy, verify, and run write transactions:

```bash
# Install dependencies
npm install

# Compile smart contracts
npx hardhat compile

# Run unit tests
npm test

# Check test coverage
npm run coverage

# Generate gas report
REPORT_GAS=true npx hardhat test

# Deploy contract to Sepolia
npx hardhat run scripts/deploy.js --network sepolia

# Verify deployed contract on Etherscan
npx hardhat verify --network sepolia 0xEcbE790a0730D8FB994B79C641c48CA4Fac71120

# Execute on-chain write transactions
npx hardhat run scripts/interact.js --network sepolia
```

## AI Usage Disclosure
AI assistance was used to support structuring the project foundation, deployment and interaction scripts (`scripts/deploy.js` and `scripts/interact.js`), troubleshooting local Hardhat/Git environment setup, and organizing this documentation. All smart contract logic, environment secrets, and on-chain Sepolia transactions were manually reviewed, executed, and verified.
