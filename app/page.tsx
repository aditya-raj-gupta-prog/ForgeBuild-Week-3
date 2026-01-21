"use client";

import { useState, useEffect } from "react";
import { ethers } from "ethers";
import abi from "./constants/abi.json";

export default function Home() {
  const [account, setAccount] = useState("");
  const [balance, setBalance] = useState("0");
  const [amount, setAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  
  const contractAddress = "0x71c4f942F9fF61B406d993a6e006d94d6e06C94E";

  const connectWallet = async () => {
    console.log("Attempting to connect...");
    
    
    const { ethereum } = window as any;

    if (ethereum) {
      try {
        const accounts = await ethereum.request({ method: "eth_requestAccounts" });
        console.log("Connected:", accounts[0]); 
        setAccount(accounts[0]);
      } catch (error) {
        console.error("Connection Error:", error);
        alert("Connection failed. Check console for details.");
      }
    } else {
      console.error("MetaMask not found!"); 
      alert("Please install MetaMask!");
    }
  };

  const depositETH = async () => {
    if (!amount) return;
    setIsLoading(true);
    try {
      const { ethereum } = window as any; 
      const provider = new ethers.BrowserProvider(ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(contractAddress, abi, signer);

      const tx = await contract.deposit({ value: ethers.parseEther(amount) });
      await tx.wait();
      alert("Deposit Successful!");
      fetchBalance();
    } catch (error) {
      console.error(error);
      alert("Transaction Failed");
    }
    setIsLoading(false);
  };

  const fetchBalance = async () => {
    console.log("THE REAL ADDRESS IS:", contractAddress);
    if (!account) return;
    try {
      const { ethereum } = window as any; 
      const provider = new ethers.BrowserProvider(ethereum);
      const contract = new ethers.Contract(contractAddress, abi, provider);

      const balanceBigInt = await contract.s_addressToAmountDeposited(account);
      setBalance(ethers.formatEther(balanceBigInt));
    } catch (error) {
      console.error("Error fetching balance:", error);
    }
  };

  useEffect(() => {
    if (account) fetchBalance();
  }, [account]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white p-4">
      <h1 className="text-4xl font-bold mb-8 text-blue-400">Sepolia Vault</h1>

      <div className="bg-gray-800 p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-700">
        {!account ? (
          <button
            onClick={connectWallet}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition"
          >
            Connect Wallet
          </button>
        ) : (
          <div className="space-y-6">
            <div className="text-center p-4 bg-gray-700 rounded-lg">
              <p className="text-gray-400 text-sm">Connected Wallet</p>
              <p className="font-mono text-sm break-all">{account}</p>
            </div>

            <div className="text-center">
              <p className="text-gray-400">Your Vault Balance</p>
              <p className="text-3xl font-bold text-green-400">{balance} ETH</p>
            </div>

            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Amount in ETH"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full p-3 bg-gray-900 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={depositETH}
                disabled={isLoading}
                className={`px-6 py-3 rounded-lg font-bold ${
                  isLoading ? "bg-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {isLoading ? "..." : "Deposit"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}