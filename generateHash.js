const circomlibjs = require("circomlibjs");
const { buildPoseidon } = circomlibjs;
const { toString } = require("ffjavascript").utils;

(async () => {
  const poseidon = await buildPoseidon(); // ✅ build it properly
  const F = poseidon.F; // ✅ no need to await F

  const password = "1234";
  const passwordBigInt = BigInt(password);
  const hash = poseidon([passwordBigInt]);
  const hashStr = F.toString(hash);

  console.log("✅ Poseidon Hash of", password, "is:\n", hashStr);
})();
