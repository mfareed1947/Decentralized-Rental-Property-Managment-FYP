import { network } from "hardhat";
import { expect } from "chai";

const { ethers, networkHelpers } = await network.create();

// ── Fixture ───────────────────────────────────────────────────────────────────

async function deployFixture() {
  const [deployer, landlord, tenant, other] = await ethers.getSigners();

  const mockUsdt = await ethers.deployContract("MockUSDT");
  await mockUsdt.waitForDeployment();

  const rentAmount = ethers.parseUnits("4500", 18);
  const deposit = rentAmount * 2n;
  const propertyId = ethers.encodeBytes32String("mongo-id-abc123");

  await mockUsdt.transfer(tenant.address, ethers.parseUnits("100000", 18));

  const rental = await ethers.deployContract("RentalAgreement", [
    mockUsdt.target,
    landlord.address,
    tenant.address,
    propertyId,
    rentAmount,
    12n,
  ]);
  await rental.waitForDeployment();

  return { mockUsdt, rental, deployer, landlord, tenant, other, rentAmount, deposit, propertyId };
}

// ── Helper: approve + sign ────────────────────────────────────────────────────

async function signLease(mockUsdt, rental, tenant, deposit) {
  await mockUsdt.connect(tenant).approve(rental.target, deposit);
  await rental.connect(tenant).sign();
}

// ── Helper: approve + payRent ────────────────────────────────────────────────

async function payOneMonth(mockUsdt, rental, tenant, rentAmount) {
  await mockUsdt.connect(tenant).approve(rental.target, rentAmount);
  await rental.connect(tenant).payRent();
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("RentalAgreement", function () {

  // ── CONTRACT-01: Deployment and getLeaseInfo ──────────────────────────────

  describe("Deployment", function () {
    it("stores landlord address correctly", async function () {
      const { rental, landlord } = await networkHelpers.loadFixture(deployFixture);
      const info = await rental.getLeaseInfo();
      expect(info.landlord).to.equal(landlord.address);
    });

    it("stores tenant address correctly", async function () {
      const { rental, tenant } = await networkHelpers.loadFixture(deployFixture);
      const info = await rental.getLeaseInfo();
      expect(info.tenant).to.equal(tenant.address);
    });

    it("stores rentAmount correctly", async function () {
      const { rental, rentAmount } = await networkHelpers.loadFixture(deployFixture);
      const info = await rental.getLeaseInfo();
      expect(info.rentAmount).to.equal(rentAmount);
    });

    it("sets depositAmount to 2x rentAmount", async function () {
      const { rental, deposit } = await networkHelpers.loadFixture(deployFixture);
      const info = await rental.getLeaseInfo();
      expect(info.depositAmount).to.equal(deposit);
    });

    it("stores propertyId correctly", async function () {
      const { rental, propertyId } = await networkHelpers.loadFixture(deployFixture);
      const info = await rental.getLeaseInfo();
      expect(info.propertyId).to.equal(propertyId);
    });

    it("initialises in CREATED state (0)", async function () {
      const { rental } = await networkHelpers.loadFixture(deployFixture);
      const info = await rental.getLeaseInfo();
      expect(info.state).to.equal(0n);
    });
  });

  // ── CONTRACT-04: sign() access control and state ──────────────────────────

  describe("sign()", function () {
    it("reverts with NotTenant when landlord calls sign()", async function () {
      const { rental, landlord } = await networkHelpers.loadFixture(deployFixture);
      await expect(rental.connect(landlord).sign())
        .to.be.revertedWithCustomError(rental, "NotTenant");
    });

    it("reverts with NotTenant when a random address calls sign()", async function () {
      const { rental, other } = await networkHelpers.loadFixture(deployFixture);
      await expect(rental.connect(other).sign())
        .to.be.revertedWithCustomError(rental, "NotTenant");
    });

    it("reverts with InvalidState on a second sign() call", async function () {
      const { rental, mockUsdt, tenant, deposit } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);
      await mockUsdt.connect(tenant).approve(rental.target, deposit);
      await expect(rental.connect(tenant).sign())
        .to.be.revertedWithCustomError(rental, "InvalidState");
    });

    it("locks depositAmount in the contract after sign()", async function () {
      const { rental, mockUsdt, tenant, deposit } = await networkHelpers.loadFixture(deployFixture);
      const before = await mockUsdt.balanceOf(rental.target);
      await signLease(mockUsdt, rental, tenant, deposit);
      const after = await mockUsdt.balanceOf(rental.target);
      expect(after - before).to.equal(deposit);
    });

    it("reduces tenant USDT balance by depositAmount after sign()", async function () {
      const { rental, mockUsdt, tenant, deposit } = await networkHelpers.loadFixture(deployFixture);
      const before = await mockUsdt.balanceOf(tenant.address);
      await signLease(mockUsdt, rental, tenant, deposit);
      const after = await mockUsdt.balanceOf(tenant.address);
      expect(before - after).to.equal(deposit);
    });

    it("transitions state to ACTIVE (1) after sign()", async function () {
      const { rental, mockUsdt, tenant, deposit } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);
      const info = await rental.getLeaseInfo();
      expect(info.state).to.equal(1n);
    });

    it("emits LeaseActivated with tenant, deposit, and startTime", async function () {
      const { rental, mockUsdt, tenant, deposit } = await networkHelpers.loadFixture(deployFixture);
      const { anyValue } = await import("@nomicfoundation/hardhat-ethers-chai-matchers/withArgs");
      await mockUsdt.connect(tenant).approve(rental.target, deposit);
      await expect(rental.connect(tenant).sign())
        .to.emit(rental, "LeaseActivated")
        .withArgs(tenant.address, deposit, anyValue);
    });
  });

  // ── CONTRACT-04 / CONTRACT-02: payRent() ─────────────────────────────────

  describe("payRent()", function () {
    it("reverts with NotTenant when landlord calls payRent()", async function () {
      const { rental, mockUsdt, tenant, deposit, landlord } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);
      await expect(rental.connect(landlord).payRent())
        .to.be.revertedWithCustomError(rental, "NotTenant");
    });

    it("reverts with InvalidState when called before sign()", async function () {
      const { rental, tenant } = await networkHelpers.loadFixture(deployFixture);
      await expect(rental.connect(tenant).payRent())
        .to.be.revertedWithCustomError(rental, "InvalidState");
    });

    it("transfers rentAmount directly from tenant to landlord (not to contract)", async function () {
      const { rental, mockUsdt, tenant, landlord, deposit, rentAmount } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);

      const landlordBefore = await mockUsdt.balanceOf(landlord.address);
      const contractBefore = await mockUsdt.balanceOf(rental.target);

      await payOneMonth(mockUsdt, rental, tenant, rentAmount);

      const landlordAfter = await mockUsdt.balanceOf(landlord.address);
      const contractAfter = await mockUsdt.balanceOf(rental.target);

      expect(landlordAfter - landlordBefore).to.equal(rentAmount);
      expect(contractAfter).to.equal(contractBefore);
    });

    it("increments paymentCount on each payRent() call", async function () {
      const { rental, mockUsdt, tenant, deposit, rentAmount } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);

      await payOneMonth(mockUsdt, rental, tenant, rentAmount);
      const info1 = await rental.getLeaseInfo();
      expect(info1.paymentCount).to.equal(1n);

      await payOneMonth(mockUsdt, rental, tenant, rentAmount);
      const info2 = await rental.getLeaseInfo();
      expect(info2.paymentCount).to.equal(2n);
    });

    it("emits RentPaid with correct paymentNumber on first payment", async function () {
      const { rental, mockUsdt, tenant, deposit, rentAmount } = await networkHelpers.loadFixture(deployFixture);
      const { anyValue } = await import("@nomicfoundation/hardhat-ethers-chai-matchers/withArgs");
      await signLease(mockUsdt, rental, tenant, deposit);
      await mockUsdt.connect(tenant).approve(rental.target, rentAmount);
      await expect(rental.connect(tenant).payRent())
        .to.emit(rental, "RentPaid")
        .withArgs(tenant.address, rentAmount, anyValue, 1n);
    });

    it("emits RentPaid with paymentNumber=2 on second payment", async function () {
      const { rental, mockUsdt, tenant, deposit, rentAmount } = await networkHelpers.loadFixture(deployFixture);
      const { anyValue } = await import("@nomicfoundation/hardhat-ethers-chai-matchers/withArgs");
      await signLease(mockUsdt, rental, tenant, deposit);
      await payOneMonth(mockUsdt, rental, tenant, rentAmount);
      await mockUsdt.connect(tenant).approve(rental.target, rentAmount);
      await expect(rental.connect(tenant).payRent())
        .to.emit(rental, "RentPaid")
        .withArgs(tenant.address, rentAmount, anyValue, 2n);
    });
  });

  // ── CONTRACT-02: isRentOverdue() ─────────────────────────────────────────

  describe("isRentOverdue()", function () {
    it("returns false immediately after sign (within 30 days)", async function () {
      const { rental, mockUsdt, tenant, deposit } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);
      expect(await rental.isRentOverdue()).to.equal(false);
    });

    it("returns true after 31 days with no payRent()", async function () {
      const { rental, mockUsdt, tenant, deposit } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);
      await networkHelpers.time.increase(31 * 24 * 60 * 60);
      expect(await rental.isRentOverdue()).to.equal(true);
    });

    it("returns false after payRent() resets the overdue timer", async function () {
      const { rental, mockUsdt, tenant, deposit, rentAmount } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);
      await networkHelpers.time.increase(31 * 24 * 60 * 60);
      expect(await rental.isRentOverdue()).to.equal(true);
      await payOneMonth(mockUsdt, rental, tenant, rentAmount);
      expect(await rental.isRentOverdue()).to.equal(false);
    });

    it("returns false when state is CREATED (not yet signed)", async function () {
      const { rental } = await networkHelpers.loadFixture(deployFixture);
      expect(await rental.isRentOverdue()).to.equal(false);
    });

    it("returns false when state is TERMINATED", async function () {
      const { rental, mockUsdt, tenant, deposit, landlord } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);
      await rental.connect(landlord).terminate();
      expect(await rental.isRentOverdue()).to.equal(false);
    });
  });

  // ── CONTRACT-03 / CONTRACT-04 / CONTRACT-05: terminate() ─────────────────

  describe("terminate()", function () {
    it("reverts with NotAuthorized when a random address calls before expiry", async function () {
      const { rental, mockUsdt, tenant, deposit, other } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);
      await expect(rental.connect(other).terminate())
        .to.be.revertedWithCustomError(rental, "NotAuthorized");
    });

    it("reverts with NotAuthorized when tenant calls before expiry", async function () {
      const { rental, mockUsdt, tenant, deposit } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);
      await expect(rental.connect(tenant).terminate())
        .to.be.revertedWithCustomError(rental, "NotAuthorized");
    });

    it("reverts with InvalidState when called before sign()", async function () {
      const { rental, landlord } = await networkHelpers.loadFixture(deployFixture);
      await expect(rental.connect(landlord).terminate())
        .to.be.revertedWithCustomError(rental, "InvalidState");
    });

    it("landlord can terminate early and deposit returns to tenant", async function () {
      const { rental, mockUsdt, tenant, deposit, landlord } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);

      const tenantBefore = await mockUsdt.balanceOf(tenant.address);
      await rental.connect(landlord).terminate();
      const tenantAfter = await mockUsdt.balanceOf(tenant.address);

      expect(tenantAfter - tenantBefore).to.equal(deposit);
    });

    it("contract USDT balance is zero after terminate()", async function () {
      const { rental, mockUsdt, tenant, deposit, landlord } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);
      await rental.connect(landlord).terminate();
      expect(await mockUsdt.balanceOf(rental.target)).to.equal(0n);
    });

    it("transitions state to TERMINATED (2) after terminate()", async function () {
      const { rental, mockUsdt, tenant, deposit, landlord } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);
      await rental.connect(landlord).terminate();
      const info = await rental.getLeaseInfo();
      expect(info.state).to.equal(2n);
    });

    it("anyone can terminate after lease expiry", async function () {
      const { rental, mockUsdt, tenant, deposit, other } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);
      await networkHelpers.time.increase((12 * 30 + 1) * 24 * 60 * 60);
      await rental.connect(other).terminate();
      const info = await rental.getLeaseInfo();
      expect(info.state).to.equal(2n);
    });

    it("emits DepositReleased with tenant address and deposit amount", async function () {
      const { rental, mockUsdt, tenant, deposit, landlord } = await networkHelpers.loadFixture(deployFixture);
      await signLease(mockUsdt, rental, tenant, deposit);
      await expect(rental.connect(landlord).terminate())
        .to.emit(rental, "DepositReleased")
        .withArgs(tenant.address, deposit);
    });

    it("emits LeaseTerminated with landlord address, deposit amount, and timestamp", async function () {
      const { rental, mockUsdt, tenant, deposit, landlord } = await networkHelpers.loadFixture(deployFixture);
      const { anyValue } = await import("@nomicfoundation/hardhat-ethers-chai-matchers/withArgs");
      await signLease(mockUsdt, rental, tenant, deposit);
      await expect(rental.connect(landlord).terminate())
        .to.emit(rental, "LeaseTerminated")
        .withArgs(landlord.address, deposit, anyValue);
    });
  });

  // ── ETH rejection ─────────────────────────────────────────────────────────

  describe("ETH rejection", function () {
    it("reverts when ETH is sent directly to the contract", async function () {
      const { rental, tenant } = await networkHelpers.loadFixture(deployFixture);
      await expect(
        tenant.sendTransaction({ to: rental.target, value: ethers.parseEther("1") })
      ).to.revert(ethers);
    });
  });

});
