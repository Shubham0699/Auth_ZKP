import axios from "axios";

// Pinata API Credentials
const PINATA_API_KEY = "98b287b7fe8df9506213";
const PINATA_SECRET_API_KEY =
  "1049b9be05608a0234fce46b12c43296552143746f755bdb0e2598ffed2e6b9c";

// Upload to Pinata
export const uploadToIPFS = async (file) => {
  const url = "https://api.pinata.cloud/pinning/pinFileToIPFS";

  const formData = new FormData();
  formData.append("file", file);

  try {
    const response = await axios.post(url, formData, {
      maxBodyLength: "Infinity",
      headers: {
        "Content-Type": "multipart/form-data",
        pinata_api_key: PINATA_API_KEY,
        pinata_secret_api_key: PINATA_SECRET_API_KEY,
      },
    });

    const cid = response.data.IpfsHash;
    console.log("✅ Uploaded to Pinata. CID:", cid);
    return `https://gateway.pinata.cloud/ipfs/${cid}`;
  } catch (error) {
    console.error(
      "❌ Pinata Upload Error:",
      error?.response?.data || error.message
    );
    throw new Error("Failed to upload to Pinata IPFS");
  }
};
