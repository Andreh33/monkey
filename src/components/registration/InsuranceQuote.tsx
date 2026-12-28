"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const quote = "https://www.slgestions.com/patinete?ref=monopatin&modo=presupuesto";

export function InsuranceQuote() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [language, setLanguage] = useState<"es" | "ca" | null>(null);

  const open = useCallback(() => {
    const locale = navigator.language.toLowerCase().split("-")[0];
    setLanguage(locale === "ca" ? "ca" : "es");
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === "#seguro-patinete") open();
    };
    onHashChange();
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [open]);

  return (
    <>
      <button type="button" className="tm-btn" aria-haspopup="dialog" onClick={open}>
        Calcular mi precio
      </button>
      <dialog
        ref={dialog}
        id="tm-modal"
        aria-labelledby="tm-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="tm-caja">
          <div className="tm-cab">
            <span id="tm-title">{language === "ca" ? "Assegurança del teu patinet" : "Seguro de tu patinete"}</span>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Cerrar">×</button>
          </div>
          {language && (
            <>
              <iframe
                src={quote + "&embed=1&lang=" + language}
                title="Calcular el precio del seguro de patinete"
                referrerPolicy="no-referrer"
              />
              <a href={quote + "&lang=" + language} target="_blank" rel="noopener noreferrer">
                Abrir el formulario en otra pestaña ↗
              </a>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
