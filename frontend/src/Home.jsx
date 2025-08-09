import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { contractConfig } from './contractConfig';
import { uploadToIPFS } from './ipfsService';

const Home = () => {
  const [authCount, setAuthCount] = useState(0);
  const [message, setMessage] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [proofData, setProofData] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contracts, setContracts] = useState({});
  const [file, setFile] = useState(null);
  const [ipfsUrl, setIpfsUrl] = useState('');
  const [txInFlight, setTxInFlight] = useState(false);
  const [uploaderKey, setUploaderKey] = useState(0);

  useEffect(() => {
    const connectWallet = async () => {
      if (!window.ethereum) {
        setMessage('🦊 Please install MetaMask');
        return;
      }
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.send('eth_requestAccounts', []);
        const signer = await provider.getSigner();

        setWalletAddress(accounts[0]);
        setSigner(signer);
        setMessage(`✅ Connected: ${accounts[0]}`);

        const verifier = new ethers.Contract(
          contractConfig.Verifier.address,
          contractConfig.Verifier.abi,
          signer
        );
        const auth = new ethers.Contract(
          contractConfig.Auth.address,
          contractConfig.Auth.abi,
          signer
        );
        setContracts({ verifier, auth });
      } catch (err) {
        console.error('❌ Wallet connect error:', err);
        setMessage('❌ MetaMask connection failed.');
      }
    };
    connectWallet();
  }, []);

  useEffect(() => {
    const fetchProof = async () => {
      try {
        const proofRes = await fetch('/proof.json');
        const inputRes = await fetch('/input.json');
        if (!proofRes.ok || !inputRes.ok) throw new Error();
        const proof = await proofRes.json();
        const input = await inputRes.json();

        const formatted = {
          a: [proof.pi_a[0], proof.pi_a[1]],
          b: [
            [proof.pi_b[0][0], proof.pi_b[0][1]],
            [proof.pi_b[1][0], proof.pi_b[1][1]],
          ],
          c: [proof.pi_c[0], proof.pi_c[1]],
          input: [input.hashedPassword],
        };

        setProofData(formatted);
        console.log('✅ Combined ZK Proof:', formatted);
      } catch {
        console.error('❌ Failed to load ZK proof/input');
        setMessage('❌ Could not load proof/input.');
      }
    };
    fetchProof();
  }, []);

  const resetUploader = () => {
    setFile(null);
    setIpfsUrl('');
    setUploaderKey((k) => k + 1);
  };

  const handleVerifyAndAuth = async () => {
    if (txInFlight) return;
    setTxInFlight(true);

    try {
      if (!signer || !contracts.verifier || !contracts.auth) {
        setMessage('❌ Wallet not connected or contracts not ready.');
        return;
      }
      if (!proofData) {
        setMessage('⚠️ ZK proof not loaded yet.');
        return;
      }

      const { a, b, c, input } = proofData;
      const isValid = await contracts.verifier.verifyProof(a, b, c, input);
      console.log('Proof Valid:', isValid);

      if (isValid) {
        const tx = await contracts.auth.authenticate(a, b, c, input);
        await tx.wait();
        setAuthCount((prev) => prev + 1);
        setMessage(`✅ Authenticated! Total: ${authCount + 1}`);
        resetUploader();
      } else {
        setMessage('❌ Verification failed.');
      }
    } catch (err) {
      console.error('❌ Contract interaction error:', err);
      setMessage('❌ Error in contract call.');
    } finally {
      setTxInFlight(false);
    }
  };

  const handleFileChange = (e) => setFile(e.target.files[0]);

  const handleUpload = async () => {
    if (!file) {
      alert('📁 Please select a file first!');
      return;
    }
    try {
      const url = await uploadToIPFS(file);
      setIpfsUrl(url);
      console.log('✅ File uploaded to IPFS:', url);
    } catch (err) {
      console.error('❌ IPFS upload failed:', err);
    }
  };

  return (
    <div className="text-center text-white">
      <h2 className="text-2xl font-bold text-purple-400">Welcome to the ZK Auth Project</h2>
      <p className="my-2">{message}</p>

      {walletAddress && (
        <p className="text-sm text-green-400 mb-2">
          🔗 Connected Wallet: {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
        </p>
      )}

      <div className="bg-gray-800 p-6 rounded-xl shadow-lg mt-4 inline-block">
        <p className="text-lg mb-4">✅ Authenticated Count: {authCount}</p>
        <button
          onClick={handleVerifyAndAuth}
          disabled={txInFlight}
          className={`bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded text-white transition-all ${
            txInFlight ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {txInFlight ? 'Processing…' : 'Verify and Authenticate'}
        </button>
      </div>

      {authCount > 0 && (
        <div className="mt-10 p-4 border rounded-lg border-purple-500 max-w-md mx-auto">
          <h2 className="text-xl mb-4 text-purple-300">📤 Upload to IPFS</h2>
          <div key={uploaderKey}>
            <input
              type="file"
              onChange={handleFileChange}
              className="mb-2 block w-full text-sm text-gray-300"
            />
            <button
              onClick={handleUpload}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded"
            >
              Upload File
            </button>
          </div>
          {ipfsUrl && (
            <p className="mt-4 text-green-400 break-all">
              ✅ Uploaded:{' '}
              <a href={ipfsUrl} target="_blank" rel="noopener noreferrer">
                {ipfsUrl}
              </a>
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default Home;