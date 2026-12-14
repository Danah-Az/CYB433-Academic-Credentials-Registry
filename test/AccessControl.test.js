const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Access Control - University Authorization", function () {
  let registry, admin, uni, other;

  beforeEach(async function () {
    [admin, uni, other] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("AcademicCredentialsRegistry");
    registry = await Registry.deploy();
    await registry.waitForDeployment();
  });

  it("admin can authorize a university and emits event", async function () {
    await expect(registry.authorizeUniversity(uni.address, "Taibah University"))
      .to.emit(registry, "UniversityAuthorized")
      .withArgs(uni.address, "Taibah University");

    const u = await registry.universities(uni.address);
    expect(u.isAuthorized).to.equal(true);
    expect(u.name).to.equal("Taibah University");
  });

  it("non-admin cannot authorize a university", async function () {
    await expect(
      registry.connect(other).authorizeUniversity(uni.address, "Fake Uni")
    ).to.be.revertedWithCustomError(registry, "UnauthorizedAccess");
  });

  it("cannot authorize the zero address", async function () {
    await expect(
      registry.authorizeUniversity(ethers.ZeroAddress, "Zero Uni")
    ).to.be.revertedWithCustomError(registry, "InvalidAddress");
  });

  it("cannot authorize the same university twice", async function () {
    await registry.authorizeUniversity(uni.address, "Taibah University");
    await expect(
      registry.authorizeUniversity(uni.address, "Taibah University")
    ).to.be.revertedWithCustomError(registry, "UniversityAlreadyAuthorized");
  });

  it("admin can remove an authorized university and emits event", async function () {
    await registry.authorizeUniversity(uni.address, "Taibah University");
    await expect(registry.removeUniversity(uni.address))
      .to.emit(registry, "UniversityRemoved")
      .withArgs(uni.address);

    const u = await registry.universities(uni.address);
    expect(u.isAuthorized).to.equal(false);
  });

  it("cannot remove a university that is not authorized", async function () {
    await expect(
      registry.removeUniversity(uni.address)
    ).to.be.revertedWithCustomError(registry, "UniversityNotAuthorized");
  });

  it("non-admin cannot remove a university", async function () {
    await registry.authorizeUniversity(uni.address, "Taibah University");
    await expect(
      registry.connect(other).removeUniversity(uni.address)
    ).to.be.revertedWithCustomError(registry, "UnauthorizedAccess");
  });
});