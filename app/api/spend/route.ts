import { NextResponse } from 'next/server';
import { createWalletClient, http, parseEther, createPublicClient } from 'viem';
import { baseSepolia } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';

export async function POST(request: Request) {
  try {
    const { amount, userAddress, powerUpType } = await request.json();

    console.log('Processing spend:', { amount, userAddress, powerUpType });

    // Create spender wallet client
    const spenderAccount = privateKeyToAccount(
      process.env.SPENDER_PRIVATE_KEY as `0x${string}`
    );

    const walletClient = createWalletClient({
      account: spenderAccount,
      chain: baseSepolia,
      transport: http(),
    });

    const publicClient = createPublicClient({
      chain: baseSepolia,
      transport: http(),
    });

    console.log('Spender address:', spenderAccount.address);
    console.log('User address:', userAddress);
    console.log('Amount:', amount);

    // Send transaction (simulating spend permission execution)
    const txHash = await walletClient.sendTransaction({
      to: userAddress as `0x${string}`,
      value: parseEther(amount),
      data: '0x',
    });

    console.log('Transaction sent:', txHash);

    // Wait for confirmation
    const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });

    console.log('Transaction confirmed!');

    // Convert BigInt to string for JSON serialization
    return NextResponse.json({
      success: true,
      txHash,
      blockNumber: receipt.blockNumber.toString(), // Convert BigInt to string
    });
  } catch (error: any) {
    console.error('Spend error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Transaction failed',
        details: error.shortMessage || error.toString()
      },
      { status: 500 }
    );
  }
}
