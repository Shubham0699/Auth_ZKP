const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("🚀 Deploying contracts with:", deployer.address);

  // 1. Deploy ZKProofVerifier
  const ZKProofVerifier = await hre.ethers.getContractFactory(
    "ZKProofVerifier"
  );
  const zkProofVerifier = await ZKProofVerifier.deploy();
  await zkProofVerifier.waitForDeployment();
  const zkProofVerifierAddress = await zkProofVerifier.getAddress();
  console.log("✅ ZKProofVerifier deployed at:", zkProofVerifierAddress);

  // 2. Deploy Verifier with zkProofVerifierAddress
  const Verifier = await hre.ethers.getContractFactory("Verifier");
  const verifier = await Verifier.deploy(zkProofVerifierAddress);
  await verifier.waitForDeployment();
  const verifierAddress = await verifier.getAddress();
  console.log("✅ Verifier deployed at:", verifierAddress);

  // 3. Deploy Auth with verifierAddress
  const Auth = await hre.ethers.getContractFactory("Auth");
  const auth = await Auth.deploy(verifierAddress);
  await auth.waitForDeployment();
  const authAddress = await auth.getAddress();
  console.log("✅ Auth deployed at:", authAddress);

  // Save ABI + addresses for frontend
  const zkProofVerifierArtifact = JSON.parse(
    fs.readFileSync(
      path.join(
        __dirname,
        "../artifacts/contracts/zkPeoofVerifier.sol/ZKProofVerifier.json"
      ),
      "utf8"
    )
  );
  const verifierArtifact = JSON.parse(
    fs.readFileSync(
      path.join(__dirname, "../artifacts/contracts/Verifier.sol/Verifier.json"),
      "utf8"
    )
  );
  const authArtifact = JSON.parse(
    fs.readFileSync(
      path.join(__dirname, "../artifacts/contracts/Auth.sol/Auth.json"),
      "utf8"
    )
  );

  const config = {
    ZKProofVerifier: {
      address: zkProofVerifierAddress,
      abi: zkProofVerifierArtifact.abi,
    },
    Verifier: {
      address: verifierAddress,
      abi: verifierArtifact.abi,
    },
    Auth: {
      address: authAddress,
      abi: authArtifact.abi,
    },
  };

  fs.writeFileSync(
    path.join(__dirname, "../src/contractConfig.js"),
    `export const contractConfig = ${JSON.stringify(config, null, 2)};\n`
  );

  console.log("📦 contractConfig.js generated successfully ✅");
}

main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exit(1);
});
