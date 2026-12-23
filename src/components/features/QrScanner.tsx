import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

// The older customer QR is "AFA|trackingId|collectionCode"; otherwise the text is the pickup code.
const toCode = (text: string) => (text.startsWith("AFA|") ? (text.split("|")[2] ?? "") : text).trim();

export function QrScanner({ onCode }: { onCode: (code: string) => void }) {
  const [active, setActive] = useState(false);
  const [error, setError] = useState("");
  const handler = useRef(onCode);
  handler.current = onCode;

  useEffect(() => {
    if (!active) return;
    let done = false;
    const started = import("html5-qrcode").then(async ({ Html5Qrcode }) => {
      const scanner = new Html5Qrcode("qr-reader");
      await scanner.start({ facingMode: "environment" }, { fps: 10, qrbox: 220 }, (text) => {
        if (done) return;
        done = true;
        setActive(false);
        handler.current(toCode(text));
      }, undefined);
      return scanner;
    });
    started.catch(() => { setError("Cannot start the camera. Allow access and open the portal over HTTPS or localhost."); setActive(false); });
    return () => {
      done = true;
      void started.then((s) => s.stop()).catch(() => {});
    };
  }, [active]);

  return (
    <div className="space-y-2">
      <Button variant="outline" onClick={() => { setError(""); setActive(!active); }}>{active ? "Stop scanner" : "Scan QR code"}</Button>
      {active && <div id="qr-reader" className="max-w-sm overflow-hidden rounded-lg" />}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
