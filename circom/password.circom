pragma circom 2.0.0;

include "../circomlib/circuits/poseidon.circom";
include "../circomlib/circuits/comparators.circom"; // to use IsEqual

template PasswordCheck() {
    // Inputs
    signal input passwordGuess;
    signal input hashedPassword;

    // Output
    signal output isValid;

    // Hash the passwordGuess
    component hasher = Poseidon(1);
    hasher.inputs[0] <== passwordGuess;
    signal hashGuess;
    hashGuess <== hasher.out;

    // Compare the hashes
    component eq = IsEqual();
    eq.in[0] <== hashGuess;
    eq.in[1] <== hashedPassword;

    isValid <== eq.out;
}

component main = PasswordCheck();
