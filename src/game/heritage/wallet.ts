/*
 * The resident's browser wallet (EIP-1193: MetaMask, Crypto.com DeFi Wallet, Rabby, Trust,
 * Coinbase Wallet, or the browser inside a mobile wallet app). Only three things are asked:
 * the address, a free Sign-In with Ethereum (EIP-4361) signature, and, only when the resident presses the button,
 * one transfer of an old NFT to the vault (the wallet app shows it and asks before anything is sent).
 */
interface Eip1193 { request(args: { method: string; params?: unknown[] }): Promise<unknown> }
const provider = (): Eip1193 | null => (typeof window !== "undefined" ? ((window as unknown as { ethereum?: Eip1193 }).ethereum ?? null) : null);

export const hasWalletApp = () => provider() !== null;

export type WalletResult<T> = { ok: true; value: T; error?: undefined } | { ok: false; value?: undefined; error: "no_wallet_app" | "rejected" };

export async function connectWallet(): Promise<WalletResult<string>> {
  const p = provider();
  if (!p) return { ok: false, error: "no_wallet_app" };
  try {
    const accounts = (await p.request({ method: "eth_requestAccounts" })) as string[];
    return accounts?.[0] ? { ok: true, value: accounts[0].toLowerCase() } : { ok: false, error: "rejected" };
  } catch {
    return { ok: false, error: "rejected" };
  }
}

const toHex = (s: string) => "0x" + Array.from(new TextEncoder().encode(s), (b) => b.toString(16).padStart(2, "0")).join("");

export async function signText(address: string, message: string): Promise<WalletResult<string>> {
  const p = provider();
  if (!p) return { ok: false, error: "no_wallet_app" };
  try {
    const sig = (await p.request({ method: "personal_sign", params: [toHex(message), address] })) as string;
    return /^0x[0-9a-fA-F]{130}$/.test(sig) ? { ok: true, value: sig } : { ok: false, error: "rejected" };
  } catch {
    return { ok: false, error: "rejected" };
  }
}

const CRONOS = { chainId: "0x19", chainName: "Cronos", nativeCurrency: { name: "CRO", symbol: "CRO", decimals: 18 }, rpcUrls: ["https://evm.cronos.org"], blockExplorerUrls: ["https://explorer.cronos.org"] };

/** Switches the wallet to Cronos, adding the network if the wallet does not know it yet. */
async function onCronos(p: Eip1193): Promise<boolean> {
  try {
    if (String(await p.request({ method: "eth_chainId" })).toLowerCase() === CRONOS.chainId) return true;
    await p.request({ method: "wallet_switchEthereumChain", params: [{ chainId: CRONOS.chainId }] });
    return true;
  } catch (e) {
    if ((e as { code?: number })?.code === 4902) {
      try {
        await p.request({ method: "wallet_addEthereumChain", params: [CRONOS] });
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

const word = (hex: string) => hex.replace(/^0x/, "").toLowerCase().padStart(64, "0");

/**
 * Sends one ERC-721 token on Cronos from the connected wallet to the vault (transferFrom).
 * The wallet app shows the transaction and the resident approves it there. Returns the tx hash.
 */
export async function sendNftToVault(from: string | null, contract: string, vault: string, tokenId: number | string): Promise<WalletResult<string> | { ok: false; error: "wrong_account" }> {
  const p = provider();
  if (!p) return { ok: false, error: "no_wallet_app" };
  try {
    const accounts = ((await p.request({ method: "eth_requestAccounts" })) as string[]).map((a) => a.toLowerCase());
    if (from && !accounts.includes(from.toLowerCase())) return { ok: false, error: "wrong_account" };
    from = from ?? accounts[0];
    if (!from) return { ok: false, error: "rejected" };
    if (!(await onCronos(p))) return { ok: false, error: "rejected" };
    const data = "0x23b872dd" + word(from) + word(vault) + word(BigInt(tokenId).toString(16));
    const hash = (await p.request({ method: "eth_sendTransaction", params: [{ from, to: contract, data }] })) as string;
    return /^0x[0-9a-fA-F]{64}$/.test(hash) ? { ok: true, value: hash } : { ok: false, error: "rejected" };
  } catch {
    return { ok: false, error: "rejected" };
  }
}

/** Deep link that opens this page inside the MetaMask app on a phone without a wallet browser. */
export const metamaskLink = () => `https://metamask.app.link/dapp/${location.host}${location.pathname}`;
