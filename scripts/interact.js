const hre = require("hardhat");

const CONTRACT_ADDRESS = "0xEcbE790a0730D8FB994B79C641c48CA4Fac71120";

async function main() {
  const [signer] = await hre.ethers.getSigners();
  console.log("Interacting with contract using account:", signer.address);

  const registry = await hre.ethers.getContractAt(
    "AcademicCredentialsRegistry",
    CONTRACT_ADDRESS,
    signer
  );

  // 1) Write transaction #1: Authorize university (using deployer address for testing)
  const universityName = "Taibah Test University";
  const tx1 = await registry.authorizeUniversity(signer.address, universityName);
  const receipt1 = await tx1.wait();
  console.log("1. authorizeUniversity tx hash:", receipt1.hash);

  // 2) Write transaction #2: Issue a credential
  const credentialId = hre.ethers.id("CRED-2026-0001");
  const credentialHash = hre.ethers.id("STUDENT-ID-1001-BSC-CS-2026");
  const tx2 = await registry.issueCredential(credentialId, credentialHash);
  const receipt2 = await tx2.wait();
  console.log("2. issueCredential tx hash:", receipt2.hash);
  console.log("   credentialId:", credentialId);

  // 3) Write transaction #3: Suspend the issued credential
  const tx3 = await registry.suspendCredential(credentialId);
  const receipt3 = await tx3.wait();
  console.log("3. suspendCredential tx hash:", receipt3.hash);

  // Read verification check
  const isValidAfterSuspend = await registry.verifyCredential(credentialId, credentialHash);
  console.log("Verified valid after suspend:", isValidAfterSuspend);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});