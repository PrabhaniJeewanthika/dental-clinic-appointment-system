"use client";

import { useEffect, useState } from "react";
import type { Messages } from "@/messages";

export function SaveLink({ t }: { t: Messages }) {
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => setCanShare("share" in navigator), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
    } catch {
      setCopied(false); // Copying was blocked; the address bar still has the link.
    }
  }
  return (
    <section className="save">
      <p>{t.saveLink}</p>
      <div>
        <button type="button" onClick={copy}>{t.copyLink}</button>
        {canShare && (
          <button type="button" onClick={() => navigator.share({ title: t.yourAppointment, url: location.href }).catch(() => {})}>
            {t.sendLink}
          </button>
        )}
      </div>
      <p aria-live="polite" className="saved">{copied && t.linkCopied}</p>
    </section>
  );
}
