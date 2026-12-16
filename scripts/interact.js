const hre = require("hardhat");

const DEFAULT_CONTRACT_ADDRESS = "0xEcbE790a0730D8FB994B79C641c48CA4Fac71120";

async function main() {
  const contractAddress = process.env.CONTRACT_ADDRESS || DEFAULT_CONTRACT_ADDRESS;
  const [signer] = await hre.ethers.getSigners();

  console.log("Interacting with contract:", contractAddress);
  console.log("Signer account:", signer.address);

  const registry = await hre.ethers.getContractAt(
    "AcademicCredentialsRegistry",
    contractAddress,
    signer
  );

  // 1) Write transaction #1: Authorize university
  const universityName = "Taibah University";
  const tx1 = await registry.authorizeUniversity(signer.address, universityName);
  const receipt1 = await tx1.wait();
  console.log("1. authorizeUniversity tx hash:", receipt1.hash);

  // 2) Write transaction #2: Issue a credential with unique ID
  const uniqueTag = `CRED-${Date.now()}`;
  const credentialId = hre.ethers.id(uniqueTag);
  const credentialHash = hre.ethers.id(`${uniqueTag}-STUDENT-HASH`);
  const tx2 = await registry.issueCredential(credentialId, credentialHash);
  const receipt2 = await tx2.wait();
  console.log("2. issueCredential tx hash:", receipt2.hash);
  console.log("   credential tag:", uniqueTag);
  console.log("   credentialId:", credentialId);

  // 3) Write transaction #3: Suspend the issued credential
  const tx3 = await registry.suspendCredential(credentialId);
  const receipt3 = await tx3.wait();
  console.log("3. suspendCredential tx hash:", receipt3.hash);

  // Read checks after suspension
  const cred = await registry.getCredential(credentialId);
  console.log("Credential status after suspend (0=None, 1=Valid, 2=Suspended, 3=Revoked):", cred.status.toString());

  try {
    const isValidAfterSuspend = await registry.verifyCredential(credentialId, credentialHash);
    console.log("Verified valid after suspend:", isValidAfterSuspend);
  } catch (err) {
    console.log("verifyCredential returned revert/empty on suspended credential (expected if suspended is rejected):", err.shortMessage || err.message);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
