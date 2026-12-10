# Academic Credentials Registry (CYB433 Project)

A decentralized Ethereum smart contract system designed to issue, verify, and revoke official university degrees while preserving graduate privacy.

## Group Members
- **Student 1:** [Danah Abdulaziz Alhejaili] — [4453310] (System Architecture & Project Setup)
- **Student 2:** [Dana Mohammed Aljehani] — [4456451] (Access Control)
- **Student 3:** [Mona Mustafa Alshaikh] — [4450824] (Credential Issuance)
- **Student 4:** [Anjad Dhaifallah Alsuhaymi] — [4455116] (Credential Verification & Revocation)
- **Student 5:** [Anfal Basim Barri] — [4455123] (Unit Testing & Coverage)
- **Student 6:** [Aram Nayyaf Alruwaythi] — [4453447] (Security Auditing)
- **Student 7:** [Rinas Mohammed Aljehani] — [4453921] (Gas Optimization)
- **Student 8:** [Alaa Hassan Alqulayti] — [4455238] (Deployment & Verification)

## Deployment Details
- **Network:** Ethereum Sepolia Testnet
- **Contract Address:** `TBD`
- **Verified Etherscan Link:** `TBD`

## Setup & Execution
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