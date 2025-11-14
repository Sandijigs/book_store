"use client";

import { createAppKit } from "@reown/appkit/react";
import { EthersAdapter } from "@reown/appkit-adapter-ethers";
import { mainnet, sepolia, polygon, arbitrum } from "@reown/appkit/networks";

// Get projectId from environment variable
const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!;

if (!projectId) {
  throw new Error("NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is not set");
}

// Metadata for your app
const metadata = {
  name: "Book Store DApp",
  description: "A decentralized book marketplace",
  url: "https://bookstore-dapp.com",
  icons: ["https://avatars.githubusercontent.com/u/37784886"],
};

// Create the Ethers adapter
const ethersAdapter = new EthersAdapter();

// Create AppKit instance
export const appKit = createAppKit({
  adapters: [ethersAdapter],
  networks: [mainnet, sepolia, polygon, arbitrum],
  metadata,
  projectId,
  features: {
    analytics: true, // Optional - Enable analytics
    email: true, // Optional - Enable email login
    socials: [], // Optional - Enable social logins
  },
  themeMode: "light",
  themeVariables: {
    "--w3m-accent": "#3b82f6", // Blue-500 to match your theme
  },
});
