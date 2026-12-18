"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { buttonBase, SIZES, VARIANTS } from "@/components/ui/Button";
import { drawResultImage, type ResultImageData } from "@/lib/result-image";

type State =
  | { step: "closed" }
  | { step: "drawing" }
  | { step: "failed" }
  | { step: "ready"; url: string; file: File; canShare: boolean };

/** Turns one confirmed result into a square picture to post or send — drawn on the visitor's own
 * device, so nothing is uploaded and Thai text is laid out by the browser. */
export function ShareResultButton(props: ResultImageData) {
  const [state, setState] = useState<State>({ step: "closed" });
  // Closing while the picture is still being drawn must not let it pop back open afterwards.
  const run = useRef(0);

  async function open() {
    const id = ++run.current;
    setState({ step: "drawing" });
    try {
      const blob = await drawResultImage(props);
      if (id !== run.current) return;
      const file = new File([blob], "amatch-result.png", { type: "image/png" });
      setState({
        step: "ready",
        url: URL.createObjectURL(blob),
        file,
        canShare: typeof navigator.canShare === "function" && navigator.canShare({ files: [file] }),
      });
    } catch {
      if (id === run.current) setState({ step: "failed" });
    }
  }

  function close() {
    run.current++;
    if (state.step === "ready") URL.revokeObjectURL(state.url);
    setState({ step: "closed" });
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="สร้างรูปประกาศผล"
        title="สร้างรูปประกาศผล"
        className="-mr-2.5 flex size-10 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-black/5 hover:text-neutral-900"
      >
        <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
          <path
            d="M10 12.5V3m0 0L6.5 6.5M10 3l3.5 3.5M4 11v4.5A1.5 1.5 0 005.5 17h9a1.5 1.5 0 001.5-1.5V11"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {state.step !== "closed" && <ShareDialog state={state} onClose={close} />}
    </>
  );
}

function ShareDialog({ state, onClose }: { state: Exclude<State, { step: "closed" }>; onClose: () => void }) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => {
      if (opener?.isConnected) opener.focus();
    };
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Portaled to <body>: a .surface card's backdrop-filter would size this overlay to the card.
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="surface w-full max-w-sm rounded-2xl !bg-white p-5">
        <p id={titleId} className="text-sm font-semibold text-neutral-900">
          รูปประกาศผล
        </p>
        <div className="mt-3 flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-background">
          {state.step === "ready" ? (
            // eslint-disable-next-line @next/next/no-img-element -- a local blob, nothing for next/image to optimize
            <img src={state.url} alt="ตัวอย่างรูปประกาศผล" className="size-full" />
          ) : (
            <p role="status" className="px-6 text-center text-xs text-neutral-500">
              {state.step === "failed" ? "สร้างรูปไม่สำเร็จ ปิดแล้วลองใหม่อีกครั้ง" : "กำลังสร้างรูป…"}
            </p>
          )}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className={`${buttonBase} ${VARIANTS.ghost} ${SIZES.md}`}
          >
            ปิด
          </button>
          {state.step === "ready" && (
            <>
              <a
                href={state.url}
                download={state.file.name}
                className={`${buttonBase} ${state.canShare ? VARIANTS.secondary : VARIANTS.primary} ${SIZES.md}`}
              >
                บันทึกรูป
              </a>
              {state.canShare && (
                <button
                  type="button"
                  // Dismissing the phone's share sheet rejects the promise — not an error.
                  onClick={() => navigator.share({ files: [state.file] }).catch(() => {})}
                  className={`${buttonBase} ${VARIANTS.primary} ${SIZES.md}`}
                >
                  แชร์
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
