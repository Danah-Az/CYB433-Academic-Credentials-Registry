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