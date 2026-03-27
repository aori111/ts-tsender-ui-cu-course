"use client";
import InputField from "@/components/ui/InputField";
import { useState, useMemo } from "react";
import useLocalStorageState from "use-local-storage-state";
import { chainsToTSender, tsenderAbi, erc20Abi } from "@/constants";
import {
  useChainId,
  useConfig,
  useAccount,
  useWriteContract,
  useReadContracts,
  useWaitForTransactionReceipt,
} from "wagmi";
import { readContract, waitForTransactionReceipt } from "@wagmi/core";
import { calculateTotal } from "@/utils";
import { formatTokenAmount } from "@/utils";
import { idchain } from "viem/chains";

export default function AirdropForm() {
  const [tokenAddress, setTokenAddress] = useLocalStorageState("tokenAddress", {
    defaultValue: "",
  });
  const [recipients, setRecipients] = useLocalStorageState("recepients", {
    defaultValue: "",
  });
  const [amounts, setAmounts] = useLocalStorageState("amounts", {
    defaultValue: "",
  });

  const chainId = useChainId();
  const config = useConfig();
  const account = useAccount();

  const total: number = useMemo(() => calculateTotal(amounts), [amounts]);

  // Transaction Detail
  const { data: tokenMetadata } = useReadContracts({
    contracts: [
      {
        abi: erc20Abi,
        address: tokenAddress as `0x${string}`,
        functionName: "name",
      },
      {
        abi: erc20Abi,
        address: tokenAddress as `0x${string}`,
        functionName: "decimals",
      },
    ],
  });

  const { data: hash, isPending, error, writeContractAsync } = useWriteContract();

  const { isLoading, isSuccess, isError } = useWaitForTransactionReceipt({
    confirmations: 1,
    hash,
  });

  async function getApproveAmount(
    tSenderAddress: string | null,
  ): Promise<number> {
    if (!tSenderAddress) {
      alert("No addres found, please use a supported chain.");
      return 0;
    }

    const response = await readContract(config, {
      abi: erc20Abi,
      address: tokenAddress as `0x${string}`,
      functionName: "allowance",
      args: [account.address, tSenderAddress as `0x${string}`],
    });

    return response as number;
  }

  async function handleSubmit() {
    const tSenderAddress = chainsToTSender[chainId]["tsender"];
    const approveAmount = await getApproveAmount(tSenderAddress);

    if (approveAmount < total) {
      const approvalHash = await writeContractAsync({
        abi: erc20Abi,
        address: tokenAddress as `0x${string}`,
        functionName: "approve",
        args: [tSenderAddress as `0x${string}`, BigInt(total)],
      });

      const approvalReceipt = await waitForTransactionReceipt(config, {
        hash: approvalHash,
      });
      console.log("Approval confirmed: ", approvalReceipt);

      await writeContractAsync({
        abi: tsenderAbi,
        address: tSenderAddress as `0x${string}`,
        functionName: "airdropERC20",
        args: [
          tokenAddress,
          // Comma or new line separated
          recipients
            .split(/[,\n]+/)
            .map((addr) => addr.trim())
            .filter((addr) => addr !== ""),
          amounts
            .split(/[,\n]+/)
            .map((amt) => amt.trim())
            .filter((amt) => amt !== ""),
          BigInt(total),
        ],
      });
    } else {
      await writeContractAsync({
        abi: tsenderAbi,
        address: tSenderAddress as `0x${string}`,
        functionName: "airdropERC20",
        args: [
          tokenAddress,
          // Comma or new line separated
          recipients
            .split(/[,\n]+/)
            .map((addr) => addr.trim())
            .filter((addr) => addr !== ""),
          amounts
            .split(/[,\n]+/)
            .map((amt) => amt.trim())
            .filter((amt) => amt !== ""),
          BigInt(total),
        ],
      });
    }
  }

  const getButtonContent = () => {
    if (isPending) {
      return (
        <div className="flex items-center justify-center space-x-2">
          <svg
            className="animate-spin h-5 w-5 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Confirming in wallet...</span>
        </div>
      );
    }
    if (isLoading) {
      return (
        <div className="flex items-center justify-center space-x-2">
          <svg
            className="animate-spin h-5 w-5 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Processing transaction...</span>
        </div>
      );
    }
    if (isSuccess) {
      return (
        <div className="flex items-center justify-center space-x-2">
          <svg
            className="h-5 w-5 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
          <span>Success! Token sent</span>
        </div>
      );
    }
    if (error || isError) {
      return (
        <div className="flex items-center justify-center space-x-2">
          <svg
            className="h-5 w-5 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
          <span>
            Failed to send token, please try again or check console for more
            details
          </span>
        </div>
      );
    }
    return "Send Token";
  };
  // Tentukan kelas tambahan berdasarkan status
  const getButtonClass = () => {
    const baseClass =
      "w-full px-6 py-3 font-medium rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition duration-300 ease-in-out transform hover:scale-98 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer";
    if (isSuccess) {
      return `${baseClass} bg-green-600 hover:bg-green-700 focus:ring-green-500 text-white`;
    }
    if (error || isError) {
      return `${baseClass} bg-red-600 hover:bg-red-700 focus:ring-red-500 text-white`;
    }
    if (isPending || isLoading) {
      return `${baseClass} bg-blue-600 cursor-wait opacity-75`;
    }
    return `${baseClass} bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 text-white`;
  };
  return (
    <div className="mx-8 my-8">
      <InputField
        label="Token Address"
        placeholder="0x123...abc"
        value={tokenAddress}
        onChange={(e) => setTokenAddress(e.target.value)}
      />
      <InputField
        label="Recipient Addresses"
        placeholder="0x123,0x456,0x789, ..."
        value={recipients}
        onChange={(e) => setRecipients(e.target.value)}
        large={true}
      />
      <InputField
        label="Amounts"
        placeholder="100,200,300, ..."
        value={amounts}
        onChange={(e) => setAmounts(e.target.value)}
        large={true}
      />
      <div className="my-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">
          Transaction Detail
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Nama Token:</span>
            <span className="font-medium text-gray-800">
              {tokenMetadata?.[0]?.result as string}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Jumlah (Wei):</span>
            <span className="font-medium text-gray-800">{total}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Jumlah Token:</span>
            <span className="font-medium text-gray-800">
              {formatTokenAmount(total, tokenMetadata?.[1]?.result as number)}
            </span>
          </div>
        </div>
      </div>
      <button
        onClick={handleSubmit}
        disabled={isLoading}
        className={getButtonClass()}
      >
        {getButtonContent()}
      </button>
    </div>
  );
}
