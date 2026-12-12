const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Credential Issuance", function () {
  let registry, admin, university, stranger;
  const credentialId = ethers.id("CERT-2026-0001");
  const credentialHash = ethers.id("graduate data + secret salt");

  beforeEach(async function () {
    [admin, university, stranger] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("AcademicCredentialsRegistry");
    registry = await Registry.deploy();
    await registry.authorizeUniversity(university.address, "Taibah University");
  });

  it("lets an authorized university issue a credential", async function () {
    await expect(registry.connect(university).issueCredential(credentialId, credentialHash))
      .to.emit(registry, "CredentialIssued")
      .withArgs(credentialId, university.address, credentialHash);

    const c = await registry.credentials(credentialId);
    expect(c.credentialHash).to.equal(credentialHash);
    expect(c.issuer).to.equal(university.address);
    expect(c.status).to.equal(1n); // Valid
  });

  it("rejects issuing from an address that is not an authorized university", async function () {
    await expect(registry.connect(stranger).issueCredential(credentialId, credentialHash))
      .to.be.revertedWithCustomError(registry, "UnauthorizedAccess");
  });

  it("rejects issuing the same credential ID twice", async function () {
    await registry.connect(university).issueCredential(credentialId, credentialHash);
    await expect(registry.connect(university).issueCredential(credentialId, credentialHash))
      .to.be.revertedWithCustomError(registry, "CredentialAlreadyExists");
  });

  it("rejects an empty credential ID or hash", async function () {
    await expect(registry.connect(university).issueCredential(ethers.ZeroHash, credentialHash))
      .to.be.revertedWithCustomError(registry, "InvalidInput");
    await expect(registry.connect(university).issueCredential(credentialId, ethers.ZeroHash))
      .to.be.revertedWithCustomError(registry, "InvalidInput");
  });
}); 