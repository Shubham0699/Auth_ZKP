// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IVerifier {
    function verifyProof(
        uint[2] calldata a,
        uint[2][2] calldata b,
        uint[2] calldata c,
        uint[1] calldata input
    ) external returns (bool);
}

contract Verifier is IVerifier {
    // Address of the verifier contract that handles verification logic
    address public zkProofVerifier;

    // Constructor to initialize the verifier contract address
    constructor(address _zkProofVerifier) {
        zkProofVerifier = _zkProofVerifier;
    }

    // The function to verify the proof sent from the frontend
    function verifyProof(
        uint[2] calldata a,
        uint[2][2] calldata b,
        uint[2] calldata c,
        uint[1] calldata input
    ) external override returns (bool) {
        require(a.length == 2, "Array 'a' must have 2 elements.");
        require(
            b.length == 2 && b[0].length == 2,
            "Array 'b' must be a 2x2 matrix."
        );
        require(c.length == 2, "Array 'c' must have 2 elements.");
        require(input.length == 1, "Array 'input' must have 1 element.");

        // Call the zkProofVerifier contract to verify the proof and decode the result
        (bool success, bytes memory result) = zkProofVerifier.call(
            abi.encodeWithSignature(
                "verifyProof(uint256[2],uint256[2][2],uint256[2],uint256[1])",
                a,
                b,
                c,
                input
            )
        );

        require(success, "ZKProofVerifier call failed");

        // Decode the result returned by ZKProofVerifier
        return abi.decode(result, (bool));
    }
}
