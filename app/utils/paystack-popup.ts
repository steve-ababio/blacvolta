interface PaystackResumeCallbacks {
  onSuccess?: (transaction: { reference?: string; [key: string]: unknown }) => void;
  onCancel?: () => void;
  onError?: (error: unknown) => void;
}

interface PaystackPopInstance {
  resumeTransaction: (accessCode: string, callbacks: PaystackResumeCallbacks) => void;
}

declare global {
  interface Window {
    PaystackPop?: new () => PaystackPopInstance;
  }
}

const PAYSTACK_INLINE_SRC = "https://js.paystack.co/v2/inline.js";
let paystackScriptPromise: Promise<void> | null = null;

export function loadPaystackInline(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Paystack can only run in the browser."));
  }
  if (window.PaystackPop) {
    return Promise.resolve();
  }
  if (paystackScriptPromise) {
    return paystackScriptPromise;
  }

  paystackScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${PAYSTACK_INLINE_SRC}"]`
    );
    if (existing) {
      if (window.PaystackPop) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => {
          paystackScriptPromise = null;
          reject(new Error("Failed to load Paystack payment script."));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = PAYSTACK_INLINE_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      paystackScriptPromise = null;
      reject(new Error("Failed to load Paystack payment script."));
    };
    document.head.appendChild(script);
  });

  return paystackScriptPromise;
}
