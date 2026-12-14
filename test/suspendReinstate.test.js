const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Credential Suspension & Reinstatement", function () {
  let registry, admin, uni, uni2, other;
  const credId = ethers.id("CERT-2026-0001");
  const credHash = ethers.id("graduate data + secret salt");

  beforeEach(async function () {
    [admin, uni, uni2, other] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("AcademicCredentialsRegistry");
    registry = await Registry.deploy();
    await registry.waitForDeployment();

    
    await registry.authorizeUniversity(uni.address, "Taibah University");
    await registry.authorizeUniversity(uni2.address, "King Saud University");
    await registry.connect(uni).issueCredential(credId, credHash);
  });

  //suspendCredential Tests 
  describe("suspendCredential", function () {
    it("issuing university can suspend a valid credential and emits event", async function () {
      await expect(registry.connect(uni).suspendCredential(credId))
        .to.emit(registry, "CredentialSuspended");

      const cred = await registry.credentials(credId);
      expect(cred.status).to.equal(2n); 
    });

    it("unauthorized account cannot suspend a credential", async function () {
      await expect(
        registry.connect(other).suspendCredential(credId)
      ).to.be.revertedWithCustomError(registry, "UnauthorizedAccess");
    });

    it("different authorized university cannot suspend another university's credential", async function () {
      await expect(
        registry.connect(uni2).suspendCredential(credId)
      ).to.be.revertedWithCustomError(registry, "UnauthorizedAccess");
    });

    it("cannot suspend a non-existent credential", async function () {
      const fakeId = ethers.id("FAKE-999");
      await expect(
        registry.connect(uni).suspendCredential(fakeId)
      ).to.be.revertedWithCustomError(registry, "CredentialNotFound");
    });

    it("cannot suspend an already suspended credential", async function () {
      await registry.connect(uni).suspendCredential(credId);
      await expect(
        registry.connect(uni).suspendCredential(credId)
      ).to.be.revertedWithCustomError(registry, "InvalidCredentialStatus");
    });
  });

  //reinstateCredential Tests 
  describe("reinstateCredential", function () {
    it("issuing university can reinstate a suspended credential and emits event", async function () {
      await registry.connect(uni).suspendCredential(credId);

      await expect(registry.connect(uni).reinstateCredential(credId))
        .to.emit(registry, "CredentialReinstated");

      const cred = await registry.credentials(credId);
      expect(cred.status).to.equal(1n); 
    });

    it("unauthorized account cannot reinstate a credential", async function () {
      await registry.connect(uni).suspendCredential(credId);
      await expect(
        registry.connect(other).reinstateCredential(credId)
      ).to.be.revertedWithCustomError(registry, "UnauthorizedAccess");
    });

    it("different authorized university cannot reinstate another university's credential", async function () {
      await registry.connect(uni).suspendCredential(credId);
      await expect(
        registry.connect(uni2).reinstateCredential(credId)
      ).to.be.revertedWithCustomError(registry, "UnauthorizedAccess");
    });

    it("cannot reinstate a non-existent credential", async function () {
      const fakeId = ethers.id("FAKE-999");
      await expect(
        registry.connect(uni).reinstateCredential(fakeId)
      ).to.be.revertedWithCustomError(registry, "CredentialNotFound");
    });

    it("cannot reinstate a credential that is already valid", async function () {
      await expect(
        registry.connect(uni).reinstateCredential(credId)
      ).to.be.revertedWithCustomError(registry, "InvalidCredentialStatus");
    });
  });

  //End-to-End Lifecycle Test
  describe("Full Credential Lifecycle", function () {
    it("completes full cycle: Issue -> Suspend -> Reinstate -> Revoke -> Reject further changes", async function () {
      //Valid (1)
      let cred = await registry.credentials(credId);
      expect(cred.status).to.equal(1n);

      //Suspended (2)
      await registry.connect(uni).suspendCredential(credId);
      cred = await registry.credentials(credId);
      expect(cred.status).to.equal(2n);

      // reactivate (Valid (1))
      await registry.connect(uni).reinstateCredential(credId);
      cred = await registry.credentials(credId);
      expect(cred.status).to.equal(1n);

      //Revoked (3)
      await registry.connect(uni).revokeCredential(credId);
      cred = await registry.credentials(credId);
      expect(cred.status).to.equal(3n);

      // Reject any attempt to suspend or reactivate the account after it has been permanently deleted
      await expect(
        registry.connect(uni).suspendCredential(credId)
      ).to.be.revertedWithCustomError(registry, "InvalidCredentialStatus");

      await expect(
        registry.connect(uni).reinstateCredential(credId)
      ).to.be.revertedWithCustomError(registry, "InvalidCredentialStatus");
    });
  });
});
