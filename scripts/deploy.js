import { network } from "hardhat";
import { writeFileSync, readFileSync, mkdirSync } from "fs";
import { resolve } from "path";

const { ethers } = await network.create();

async function main() {
  const [deployer, landlord, tenant] = await ethers.getSigners();

  console.log("Deploying contracts with account:", deployer.address);

  // 1. Deploy MockUSDT test token
  const mockUsdt = await ethers.deployContract("MockUSDT");
  await mockUsdt.waitForDeployment();
  console.log("MockUSDT deployed to:", mockUsdt.target);

  // 2. Deploy RentalAgreement with demo parameters
  //    In production (Phase 7), these args come from a real booking record.
  //    For local testing, use signers[1] as landlord and signers[2] as tenant.
  const rentAmount = ethers.parseUnits("4500", 18);
  const propertyId = ethers.encodeBytes32String("demo-property-001");

  const rental = await ethers.deployContract("RentalAgreement", [
    mockUsdt.target,     // _usdtToken — .target not .address (ethers v6)
    landlord.address,    // _landlord
    tenant.address,      // _tenant
    propertyId,          // _propertyId (bytes32)
    rentAmount,          // _rentAmount (18 decimals)
    12n,                 // _leaseDurationMonths
  ]);
  await rental.waitForDeployment();
  console.log("RentalAgreement deployed to:", rental.target);

  // 3. Mint USDT to tenant so they can sign the lease in local testing
  await mockUsdt.transfer(tenant.address, ethers.parseUnits("100000", 18));
  console.log("Minted 100,000 USDT to tenant:", tenant.address);

  // 4. Copy ABI to src/abi/ for Phase 4 frontend integration
  //    artifacts/ is populated by npx hardhat compile (run before this script)
  const artifactPath = resolve("artifacts/contracts/RentalAgreement.sol/RentalAgreement.json");
  const artifact = JSON.parse(readFileSync(artifactPath, "utf-8"));
  mkdirSync(resolve("src/abi"), { recursive: true });
  writeFileSync(
    resolve("src/abi/RentalAgreement.json"),
    JSON.stringify(artifact.abi, null, 2)
  );
  console.log("ABI copied to src/abi/RentalAgreement.json");

  console.log("\nDeployment summary:");
  console.log("  MockUSDT:         ", mockUsdt.target);
  console.log("  RentalAgreement:  ", rental.target);
  console.log("  Landlord (test):  ", landlord.address);
  console.log("  Tenant (test):    ", tenant.address);
}

main().catch(err => {
  console.error("Deploy failed:", err.message);
  process.exit(1);
});
