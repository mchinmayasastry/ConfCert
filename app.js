let web3;
let contract;
let account;

// 🔴 PASTE YOUR DEPLOYED ConfCert CONTRACT ADDRESS
const CONTRACT_ADDRESS = "0xbEd3F329aBC9BB66160a84Be95f1DFa1A9aAB50E";

// ABI (must match ConfCert.sol)
const ABI = [
  {
    "inputs": [
      { "internalType": "string", "name": "_studentName", "type": "string" },
      { "internalType": "string", "name": "_ipfsCID", "type": "string" }
    ],
    "name": "issueCertificate",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "_certId", "type": "uint256" }],
    "name": "getCertificate",
    "outputs": [
      { "internalType": "uint256", "name": "", "type": "uint256" },
      { "internalType": "string", "name": "", "type": "string" },
      { "internalType": "string", "name": "", "type": "string" },
      { "internalType": "uint256", "name": "", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "nextCertId",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  }
];

async function connectWallet() {
  if (!window.ethereum) {
    alert("Install MetaMask");
    return;
  }

  web3 = new Web3(window.ethereum);
  const accounts = await ethereum.request({ method: "eth_requestAccounts" });
  account = accounts[0];

  contract = new web3.eth.Contract(ABI, CONTRACT_ADDRESS);
  document.getElementById("account").innerText = "Connected: " + account;
}

function switchTab(tab) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));

  document.querySelector(`.tab[onclick*="${tab}"]`).classList.add("active");
  document.getElementById(tab).classList.add("active");
}

async function issueCertificate() {
  if (!contract) return alert("Connect wallet first");

  const name = document.getElementById("studentName").value;
  const cid = document.getElementById("ipfsCID").value;

  if (!name || !cid) return alert("Fill all fields");

  try {
    const certId = await contract.methods.nextCertId().call();

    await contract.methods
      .issueCertificate(name, cid)
      .send({ from: account });

    document.getElementById("issueResult").innerHTML =
      `✅ Certificate issued<br><strong>ID:</strong> ${certId}`;
  } catch (err) {
    console.error(err);
    alert("Only coordinator can issue certificates");
  }
}

async function verifyCertificate() {
  if (!contract) return alert("Connect wallet first");

  const id = document.getElementById("certId").value;
  if (!id) return alert("Enter certificate ID");

  try {
    const c = await contract.methods.getCertificate(id).call();
    document.getElementById("verifyResult").innerHTML = `
      <strong>Student:</strong> ${c[1]}<br>
      <strong>Issued:</strong> ${new Date(c[3] * 1000).toLocaleString()}<br>
      <a href="https://ipfs.io/ipfs/${c[2]}" target="_blank">View Certificate</a>
    `;
  } catch {
    document.getElementById("verifyResult").innerText =
      "❌ Certificate not found";
  }
}
