"use client";

import { useAccount } from "wagmi";
import HomeContent from "@/components/HomeContent";

export default function Home() {
  const { isConnected } = useAccount();
  return (
    <div>
      {isConnected ? (
        <div>
          <HomeContent />
        </div>
      ) : (
        <div className="min-h-screen bg-gray-800 text-white flex flex-col items-center justify-center m-8 rounded-2xl shadow-lg border-2 border-gray-700">
          <svg
            className="w-16 h-16 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
            />
          </svg>
          <p className="text-xl font-semibold">Please connect your wallet...</p>
        </div>
      )}
    </div>
  );
}
