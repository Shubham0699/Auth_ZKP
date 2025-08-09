import VerifierABI from "./artifacts/contracts/Verifier.sol/Verifier.json";
import AuthABI from "./artifacts/contracts/Auth.sol/Auth.json";
import ZKProofVerifierABI from "./artifacts/contracts/zkPeoofVerifier.sol/ZKProofVerifier.json";

export const contractConfig = {
  ZKProofVerifier: {
    address: "0x5FbDB2315678afecb367f032d93F642f64180aa3", // Deployed address for ZKProofVerifier
    abi: ZKProofVerifierABI.abi, // ABI from ZKProofVerifier.json
  },
  Verifier: {
    address: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512", // Deployed address for Verifier
    abi: VerifierABI.abi, // ABI from Verifier.json
  },
  Auth: {
    address: "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0", // Deployed address for Auth
    abi: AuthABI.abi, // ABI from Auth.json
  },
};
