const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Credential Verification and Revocation", function () {
    let registry;
    let admin, university, otherUniversity, verifier;
    let credentialId, credentialHash, invalidHash, unknownId;

    beforeEach(async function () {
        [admin, university, otherUniversity, verifier] =
            await ethers.getSigners();

        const Registry = await ethers.getContractFactory(
            "AcademicCredentialsRegistry"
        );

        registry = await Registry.deploy();
        await registry.waitForDeployment();

        credentialId = ethers.id("Credential-001");
        credentialHash = ethers.id("Original Certificate");
        invalidHash = ethers.id("Modified Certificate");
        unknownId = ethers.id("Unknown Credential");

        await registry.connect(admin).authorizeUniversity(
            university.address,
            "Taibah University"
        );

        await registry.connect(admin).authorizeUniversity(
            otherUniversity.address,
            "Other University"
        );

        await registry.connect(university).issueCredential(
            credentialId,
            credentialHash
        );
    });

    // Credential Retrieval

    it("should retrieve an existing credential", async function () {
        const credential = await registry
            .connect(verifier)
            .getCredential(credentialId);

        expect(credential.credentialHash).to.equal(credentialHash);
        expect(credential.issuer).to.equal(university.address);
        expect(credential.status).to.equal(1n);
        expect(credential.issuedAt).to.be.greaterThan(0n);
        expect(credential.revokedAt).to.equal(0n);
    });

    it("should reject retrieval of a non-existent credential", async function () {
        await expect(
            registry.getCredential(unknownId)
        ).to.be.revertedWithCustomError(
            registry,
            "CredentialNotFound"
        );
    });

    // Credential Verification

    it("should verify a valid credential", async function () {
        expect(
            await registry.connect(verifier).verifyCredential(
                credentialId,
                credentialHash
            )
        ).to.equal(true);
    });

    it("should reject a modified credential hash", async function () {
        expect(
            await registry.verifyCredential(
                credentialId,
                invalidHash
            )
        ).to.equal(false);
    });

    it("should return false for a non-existent credential", async function () {
        expect(
            await registry.verifyCredential(
                unknownId,
                credentialHash
            )
        ).to.equal(false);
    });

    it("should return false for a revoked credential", async function () {
        await registry.connect(university).revokeCredential(
            credentialId
        );

        expect(
            await registry.verifyCredential(
                credentialId,
                credentialHash
            )
        ).to.equal(false);
    });

    // Credential Revocation

    it("should allow the issuing university to revoke a credential", async function () {
        await registry.connect(university).revokeCredential(
            credentialId
        );

        const credential = await registry.getCredential(
            credentialId
        );

        expect(credential.status).to.equal(3n);
        expect(credential.revokedAt).to.be.greaterThan(0n);
    });

    it("should reject revocation by an unauthorized user", async function () {
        await expect(
            registry.connect(verifier).revokeCredential(
                credentialId
            )
        ).to.be.revertedWithCustomError(
            registry,
            "UnauthorizedAccess"
        );
    });

    it("should reject revocation by another authorized university", async function () {
        await expect(
            registry.connect(otherUniversity).revokeCredential(
                credentialId
            )
        ).to.be.revertedWithCustomError(
            registry,
            "UnauthorizedAccess"
        );
    });

    it("should reject revocation of a non-existent credential", async function () {
        await expect(
            registry.connect(university).revokeCredential(
                unknownId
            )
        ).to.be.revertedWithCustomError(
            registry,
            "CredentialNotFound"
        );
    });

    it("should reject revocation of an already revoked credential", async function () {
        await registry.connect(university).revokeCredential(
            credentialId
        );

        await expect(
            registry.connect(university).revokeCredential(
                credentialId
            )
        ).to.be.revertedWithCustomError(
            registry,
            "InvalidCredentialStatus"
        );
    });

    it("should emit the CredentialRevoked event", async function () {
        const tx = await registry
            .connect(university)
            .revokeCredential(credentialId);

        const receipt = await tx.wait();
        const block = await ethers.provider.getBlock(
            receipt.blockNumber
        );

        await expect(tx)
            .to.emit(registry, "CredentialRevoked")
            .withArgs(
                credentialId,
                university.address,
                BigInt(block.timestamp)
            );
    });
});