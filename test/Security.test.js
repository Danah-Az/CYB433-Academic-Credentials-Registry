const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Security - Pause and Admin Transfer", function () {
  let registry, admin, uni, other, newAdmin;
  const credId = ethers.id("CRED-1");
  const credHash = ethers.id("HASH-1");

  beforeEach(async function () {
    [admin, uni, other, newAdmin] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("AcademicCredentialsRegistry");
    registry = await Factory.deploy();
    await registry.waitForDeployment();
    await registry.authorizeUniversity(uni.address, "Taibah University");
  });

  // ---------- Pause ----------
  it("admin can pause and emits event", async function () {
    await expect(registry.pause()).to.emit(registry, "Paused").withArgs(admin.address);
    expect(await registry.paused()).to.equal(true);
  });

  it("non-admin cannot pause", async function () {
    await expect(registry.connect(other).pause())
      .to.be.revertedWithCustomError(registry, "UnauthorizedAccess");
  });

  it("non-admin cannot unpause", async function () {
    await registry.pause();
    await expect(registry.connect(other).unpause())
      .to.be.revertedWithCustomError(registry, "UnauthorizedAccess");
  });

  it("cannot pause twice", async function () {
    await registry.pause();
    await expect(registry.pause()).to.be.revertedWithCustomError(registry, "AlreadyPaused");
  });

  it("cannot unpause when not paused", async function () {
    await expect(registry.unpause()).to.be.revertedWithCustomError(registry, "NotPaused");
  });

  it("issuing is blocked while paused", async function () {
    await registry.pause();
    await expect(registry.connect(uni).issueCredential(credId, credHash))
      .to.be.revertedWithCustomError(registry, "ContractPaused");
  });

  it("issuing works again after unpause", async function () {
    await registry.pause();
    await registry.unpause();
    await expect(registry.connect(uni).issueCredential(credId, credHash))
      .to.emit(registry, "CredentialIssued");
  });

  it("reinstating is blocked while paused", async function () {
    await registry.connect(uni).issueCredential(credId, credHash);
    await registry.connect(uni).suspendCredential(credId);
    await registry.pause();
    await expect(registry.connect(uni).reinstateCredential(credId))
      .to.be.revertedWithCustomError(registry, "ContractPaused");
  });

  it("revoking still works while paused", async function () {
    await registry.connect(uni).issueCredential(credId, credHash);
    await registry.pause();
    await expect(registry.connect(uni).revokeCredential(credId))
      .to.emit(registry, "CredentialRevoked");
  });

  it("verification still works while paused", async function () {
    await registry.connect(uni).issueCredential(credId, credHash);
    await registry.pause();
    expect(await registry.verifyCredential(credId, credHash)).to.equal(true);
  });

  // ---------- Two-step admin transfer ----------
  it("transferAdmin sets pendingAdmin without changing admin", async function () {
    await expect(registry.transferAdmin(newAdmin.address))
      .to.emit(registry, "AdminTransferStarted")
      .withArgs(admin.address, newAdmin.address);
    expect(await registry.admin()).to.equal(admin.address);
    expect(await registry.pendingAdmin()).to.equal(newAdmin.address);
  });

  it("non-admin cannot start an admin transfer", async function () {
    await expect(registry.connect(other).transferAdmin(other.address))
      .to.be.revertedWithCustomError(registry, "UnauthorizedAccess");
  });

  it("cannot transfer admin to the zero address", async function () {
    await expect(registry.transferAdmin(ethers.ZeroAddress))
      .to.be.revertedWithCustomError(registry, "InvalidAddress");
  });

  it("pending admin can accept and becomes admin", async function () {
    await registry.transferAdmin(newAdmin.address);
    await expect(registry.connect(newAdmin).acceptAdmin())
      .to.emit(registry, "AdminTransferred")
      .withArgs(admin.address, newAdmin.address);
    expect(await registry.admin()).to.equal(newAdmin.address);
    expect(await registry.pendingAdmin()).to.equal(ethers.ZeroAddress);
  });

  it("an address that is not pending cannot accept admin", async function () {
    await registry.transferAdmin(newAdmin.address);
    await expect(registry.connect(other).acceptAdmin())
      .to.be.revertedWithCustomError(registry, "UnauthorizedAccess");
  });

  it("old admin loses privileges after transfer", async function () {
    await registry.transferAdmin(newAdmin.address);
    await registry.connect(newAdmin).acceptAdmin();
    await expect(registry.pause())
      .to.be.revertedWithCustomError(registry, "UnauthorizedAccess");
  });
});
