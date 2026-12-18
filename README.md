# Academic Credentials Registry (CYB433 Project)

A decentralized Ethereum smart contract system designed to issue, verify, suspend, reinstate, and revoke official university degrees while preserving graduate privacy.

## Group Members
- **Student 1:** Danah Abdulaziz Alhejaili — 4453310 (Project Setup, Core Data Structures & System Architecture)
- **Student 2:** Dana Mohammed Aljehani — 4456451 (Access Control, University Management & Matrix)
- **Student 3:** Mona Mustafa Alshaikh — 4450824 (Credential Issuance, Privacy Design & Architecture Diagram)
- **Student 4:** Anjad Dhaifallah Alsuhaymi — 4455116 (Verification, Revocation & Industry Analysis)
- **Student 5:** Anfal Basim Barri — 4455123 (Credential Suspension/Reinstatement, Test Integration & Coverage)
- **Student 6:** Aram Nayyaf Alruwaythi — 4453447 (Security Controls, Slither Audit & Two-Step Admin / Pause)
- **Student 7:** Rinas Mohammed Aljehani — 4453921 (Batch Issuance & Gas Optimization)
- **Student 8:** Alaa Hassan Alqulayti — 4455238 (Sepolia Deployment, Scripts & Verification)

## Deployment Details
- **Network:** Ethereum Sepolia Testnet
- **Contract Address:** `0xC9ED57D6f86Fc36Bdc1aBB829a92324d4f516feD`
- **Verified Etherscan Link:** https://sepolia.etherscan.io/address/0xC9ED57D6f86Fc36Bdc1aBB829a92324d4f516feD#code
- **Deployer / Admin Address:** `0x1761E4ab4a8BCae9b29d8F4efd128a4d4Bc31e2C`

### Executed Write Transactions (Sepolia)
1. **Authorize University (`authorizeUniversity`):**
   - **Tx Hash:** `0xbe2e63bc6d461ec8675ab75a6518321edc06c785396deb8cc76b0753ce310512`
2. **Issue Credential (`issueCredential`):**
   - **Credential Tag:** `CRED-1797515184893`
   - **Credential ID:** `0x5b95ab0530256db216e2911bc55ead35bfa7a2838e9d0f05ef83b82a8ef07c68`
   - **Tx Hash:** `0x5da04ddb392bb8267baa048064030ea8fb33c9a39488d31a4e9917b6a97f7426`
3. **Suspend Credential (`suspendCredential`):**
   - **Tx Hash:** `0xd8039c3e7fe1f4f5a301958bb27ab6c4fbbdec0b1db2d1eef894031046837fe9`
   - **Post-Suspension Verification (`verifyCredential`):** `false` (status `2` / Suspended)

## Setup & Execution
Create a local `.env` file in the project root based on `.env.example` (do not commit `.env` to Git):

```env
SEPOLIA_RPC_URL=your_sepolia_rpc_url
PRIVATE_KEY=your_wallet_private_key
ETHERSCAN_API_KEY=your_etherscan_api_key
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
npx hardhat verify --network sepolia 0xC9ED57D6f86Fc36Bdc1aBB829a92324d4f516feD

# Execute on-chain write transactions
npx hardhat run scripts/interact.js --network sepolia

AI Usage Disclosure

AI assistance was used to support structuring the project foundation, deployment and interaction scripts (scripts/deploy.js and scripts/interact.js), troubleshooting local Hardhat/Git environment setup, and organizing this documentation. All smart contract logic, environment secrets, and on-chain Sepolia transactions were manually reviewed, executed, and verified.