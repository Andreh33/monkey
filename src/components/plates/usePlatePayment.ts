"use client";

import { useEffect, useRef, useState } from "react";
import { checkoutAttemptCanReset } from "@/lib/checkout-client";
import { checkoutError } from "@/lib/checkout-copy";
import type { CheckoutCreateInput, CheckoutStatusResult } from "@/lib/checkout-types";

type Attempt = { token: string; fingerprint: string };
type Payload = Omit<CheckoutCreateInput, "checkoutToken">;

function newToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, "0")).join("");
}

async function cancel(token: string) {
  const response = await fetch("/api/checkout/cancel", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ checkoutToken: token }),
  });
  if (!response.ok) throw new Error();
  const status: CheckoutStatusResult = await response.json();
  if (status.paid || status.status === "PENDING") {
    window.location.replace("/checkout/confirmacion?token=" + token);
    return false;
  }
  return true;
}

export function usePlatePayment() {
  const attempt = useRef<Attempt>();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [returnError, setReturnError] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get("token");
    const back = (event: PageTransitionEvent) => {
      if (event.persisted) { lock.current = false; setBusy(false); }
    };
    window.addEventListener("pageshow", back);
    let active = true;
    if (params.get("cancelled") === "1" && token && /^[a-f0-9]{64}$/.test(token)) {
      setNotice("Comprobando el estado del pago…");
      cancel(token).then(closed => {
        if (!active || !closed) return;
        history.replaceState(history.state, "", "/placas");
        setChecking(false);
        setNotice("Pago cancelado. Puedes configurar tu placa de nuevo.");
      }).catch(() => {
        if (!active) return;
        setNotice("No hemos podido comprobar el pago anterior. Vuelve a intentarlo antes de iniciar otro.");
        setReturnError(true);
      });
    } else setChecking(false);
    return () => { active = false; window.removeEventListener("pageshow", back); };
  }, []);

  async function pay(payload: Payload) {
    if (checking || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const fingerprint = JSON.stringify(payload);
      if (attempt.current && attempt.current.fingerprint !== fingerprint) {
        if (!(await cancel(attempt.current.token))) return;
        attempt.current = undefined;
      }
      const previous = attempt.current;
      const current = previous ?? { token: newToken(), fingerprint };
      attempt.current = current;
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, checkoutToken: current.token }),
      });
      const result = await response.json();
      if (!response.ok) {
        if (checkoutAttemptCanReset(result.code, !!previous)) attempt.current = undefined;
        setError(result.code === "UNSUPPORTED_DESTINATION" ? "Revisa el código postal. El envío incluido es solo para España peninsular." : checkoutError(result.code, "es"));
      } else {
        const to = new URL(result.url, location.origin);
        if (to.origin !== "https://checkout.stripe.com" && !(to.origin === location.origin && to.pathname === "/checkout/confirmacion")) throw new Error();
        location.assign(to.href);
        return;
      }
    } catch {
      setError("No hemos podido conectar con el pago. Reinténtalo aquí para recuperar la misma operación.");
    }
    lock.current = false;
    setBusy(false);
  }
  return { busy, checking, error, notice, returnError, pay };
}
