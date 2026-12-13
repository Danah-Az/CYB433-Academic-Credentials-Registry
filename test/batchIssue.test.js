const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Batch Credential Issuance", function () {
  let registry, university, stranger;

  const makeIds = (n) => Array.from({ length: n }, (_, i) => ethers.id(`CERT-${i}`));
  const makeHashes = (n) => Array.from({ length: n }, (_, i) => ethers.id(`DATA-${i}`));

  beforeEach(async function () {
    [, university, stranger] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("AcademicCredentialsRegistry");
    registry = await Registry.deploy();
    await registry.authorizeUniversity(university.address, "Taibah University");
  });

  it("issues several credentials in one transaction", async function () {
    const ids = makeIds(10);
    const hashes = makeHashes(10);

    await expect(registry.connect(university).batchIssueCredentials(ids, hashes))
      .to.emit(registry, "BatchCredentialsIssued")
      .withArgs(university.address, 10);

    for (let i = 0; i < 10; i++) {
      expect(await registry.verifyCredential(ids[i], hashes[i])).to.equal(true);
    }
  });

  it("rejects an unauthorized caller", async function () {
    await expect(registry.connect(stranger).batchIssueCredentials(makeIds(2), makeHashes(2)))
      .to.be.revertedWithCustomError(registry, "UnauthorizedAccess");
  });

  it("rejects issuing while paused", async function () {
    await registry.pause();
    await expect(registry.connect(university).batchIssueCredentials(makeIds(2), makeHashes(2)))
      .to.be.revertedWithCustomError(registry, "ContractPaused");
  });

  it("rejects empty, oversized and mismatched arrays", async function () {
    const cases = [
      [[], []],
      [makeIds(51), makeHashes(51)],
      [makeIds(3), makeHashes(2)],
    ];
    for (const [ids, hashes] of cases) {
      await expect(registry.connect(university).batchIssueCredentials(ids, hashes))
        .to.be.revertedWithCustomError(registry, "InvalidInput");
    }
  });

  it("rejects a zero ID or zero hash", async function () {
    await expect(registry.connect(university).batchIssueCredentials([ethers.ZeroHash], makeHashes(1)))
      .to.be.revertedWithCustomError(registry, "InvalidInput");
    await expect(registry.connect(university).batchIssueCredentials(makeIds(1), [ethers.ZeroHash]))
      .to.be.revertedWithCustomError(registry, "InvalidInput");
  });

  it("reverts the whole batch if one ID is duplicated", async function () {
    const [first, second] = makeIds(2);
    await expect(registry.connect(university).batchIssueCredentials([first, second, first], makeHashes(3)))
      .to.be.revertedWithCustomError(registry, "CredentialAlreadyExists");

    expect((await registry.credentials(first)).status).to.equal(0n); // None
  });
});