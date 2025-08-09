// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/// @title Auth Contract with ZK Proof Integration
/// @notice This contract authenticates users via Zero-Knowledge Proofs using an external Verifier contract

interface IVerifier {
    function verifyProof(
        uint[2] calldata a,
        uint[2][2] calldata b,
        uint[2] calldata c,
        uint[1] calldata input
    ) external view returns (bool);
}

contract Auth {
    address public owner;
    IVerifier public verifier;

    mapping(address => bool) public isAuthenticated;

    event Authenticated(address indexed user);
    event VerifierChanged(
        address indexed oldVerifier,
        address indexed newVerifier
    );

    /// @notice Initializes with Verifier contract address
    constructor(address _verifier) {
        require(_verifier != address(0), "Verifier address cannot be zero");
        owner = msg.sender;
        verifier = IVerifier(_verifier);
    }

    /// @notice Restricts function to only owner
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    /// @notice Allows the owner to update the verifier contract
    function setVerifier(address _verifier) external onlyOwner {
        require(_verifier != address(0), "Verifier address cannot be zero");
        emit VerifierChanged(address(verifier), _verifier);
        verifier = IVerifier(_verifier);
    }

    /// @notice Authenticates a user using a valid ZK proof
    function authenticate(
        uint[2] calldata a,
        uint[2][2] calldata b,
        uint[2] calldata c,
        uint[1] calldata input
    ) external {
        bool isValid = verifier.verifyProof(a, b, c, input);
        require(isValid, "Invalid ZK proof");

        isAuthenticated[msg.sender] = true;
        emit Authenticated(msg.sender);
    }

    /// @notice Checks if an address is authenticated
    function checkAuth(address user) external view returns (bool) {
        return isAuthenticated[user];
    }
}
