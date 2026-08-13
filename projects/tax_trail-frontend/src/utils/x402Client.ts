import algosdk from "algosdk";

// TestNet public node defaults
const ALGOD_URL = "https://testnet-api.algonode.cloud";
const ALGOD_TOKEN = "";
const algodClient = new algosdk.Algodv2(ALGOD_TOKEN, ALGOD_URL);

// Interface for logger/terminal
export interface LogEntry {
  timestamp: string;
  type: "request" | "challenge" | "payment" | "retry" | "response" | "info" | "error";
  message: string;
  data?: any;
}

export type LogCallback = (log: LogEntry) => void;

/**
 * Encodes a JSON object to Base64
 */
function encodeBase64(obj: any): string {
  const str = JSON.stringify(obj);
  return btoa(unescape(encodeURIComponent(str)));
}

/**
 * Decodes a Base64 string to JSON
 */
function decodeBase64(b64: string): any {
  const str = decodeURIComponent(escape(atob(b64)));
  return JSON.parse(str);
}

/**
 * Transparent fetch wrapper with x402 payment negotiation using real wallet
 */
export async function x402Fetch(
  url: string,
  options: RequestInit = {},
  activeAddress: string,
  signTransactions: (txns: Uint8Array[], indexesToSign?: number[]) => Promise<Uint8Array[]>,
  onLog?: LogCallback
): Promise<{ response: Response; body: any; logs: LogEntry[] }> {
  const logs: LogEntry[] = [];
  const addLog = (type: LogEntry["type"], message: string, data?: any) => {
    const entry: LogEntry = {
      timestamp: new Date().toLocaleTimeString(),
      type,
      message,
      data
    };
    logs.push(entry);
    if (onLog) onLog(entry);
  };

  // Step 1: Initial request
  const method = options.method || "GET";
  addLog("request", `Sending ${method} request to ${url}...`, { headers: options.headers });
  
  let response = await fetch(url, options);
  addLog("info", `Response status: ${response.status} ${response.statusText}`);

  // Step 2: Handle 402 Payment Required
  if (response.status === 402) {
    addLog("challenge", "402 Payment Required! x402 paywall encountered.");
    
    // Decode payment requirements from PAYMENT-REQUIRED header
    const paymentRequiredHeader = response.headers.get("PAYMENT-REQUIRED");
    if (!paymentRequiredHeader) {
      addLog("error", "Missing PAYMENT-REQUIRED header from server!");
      throw new Error("Missing PAYMENT-REQUIRED header");
    }

    let requirements;
    try {
      requirements = decodeBase64(paymentRequiredHeader);
      addLog("info", "Decoded payment requirements successfully.", requirements);
    } catch (e) {
      addLog("error", "Failed to decode PAYMENT-REQUIRED header!");
      throw new Error("Malformed PAYMENT-REQUIRED header");
    }

    // Pick first payment option (scheme: exact)
    const selected = requirements.accepts[0];
    if (!selected || selected.scheme !== "exact") {
      addLog("error", "Only 'exact' payment scheme is supported.");
      throw new Error("Unsupported payment scheme");
    }

    addLog("payment", `Constructing payment of ${selected.amount} units of asset ${selected.asset} to ${selected.payTo}...`);

    // Step 3: Construct and sign Algorand transaction using real connected wallet
    try {
      const params = await algodClient.getTransactionParams().do();
      
      // Build AssetTransfer transaction (USDC testnet or other ASA)
      const txn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
        sender: activeAddress,
        receiver: selected.payTo,
        assetIndex: parseInt(selected.asset),
        amount: BigInt(selected.amount),
        suggestedParams: params,
        note: new TextEncoder().encode(`x402-payment-${Date.now()}`)
      });

      // Sign transaction using WalletConnect provider
      addLog("info", "Prompting wallet for transaction signature...");
      const encodedTxn = algosdk.encodeUnsignedTransaction(txn);
      const signedTxns = await signTransactions([encodedTxn]);
      const base64SignedTxn = Buffer.from(signedTxns[0]).toString("base64");

      addLog("info", "Transaction signed successfully via connected wallet.");

      // Build PaymentPayload
      const paymentPayload = {
        x402Version: 2,
        resource: requirements.resource,
        accepted: selected,
        payload: {
          paymentGroup: [base64SignedTxn],
          paymentIndex: 0
        }
      };

      const encodedPayload = encodeBase64(paymentPayload);
      addLog("info", "Encoded PAYMENT-SIGNATURE payload.", paymentPayload);

      // Step 4: Retry request with PAYMENT-SIGNATURE header
      addLog("retry", "Retrying original request with PAYMENT-SIGNATURE header...");
      const retryHeaders = {
        ...(options.headers || {}),
        "PAYMENT-SIGNATURE": encodedPayload
      };

      response = await fetch(url, {
        ...options,
        headers: retryHeaders
      });
      
      addLog("info", `Retry response status: ${response.status} ${response.statusText}`);

    } catch (err: any) {
      addLog("error", `Payment construction/signature failed: ${err.message}`);
      throw err;
    }
  }

  // Step 5: Handle Final Response
  const contentType = response.headers.get("content-type") || "";
  let body;
  if (contentType.includes("application/json")) {
    body = await response.json();
  } else {
    body = await response.text();
  }

  if (response.ok) {
    addLog("response", "Request completed successfully!", body);
    
    // Check for PAYMENT-RESPONSE header
    const paymentResponseHeader = response.headers.get("PAYMENT-RESPONSE");
    if (paymentResponseHeader) {
      try {
        const settlement = decodeBase64(paymentResponseHeader);
        addLog("info", "Payment settled successfully on Algorand Blockchain!", settlement);
      } catch {}
    }
  } else {
    addLog("error", `Request failed with status ${response.status}`, body);
  }

  return { response, body, logs };
}

