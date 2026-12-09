"use client";

import { useEffect, useState } from "react";
import { Check, Copy, QrCode, Share2 } from "lucide-react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ShareListingButtonProps {
  listingId: string;
  title: string;
}

export function ShareListingButton({
  listingId,
  title,
}: ShareListingButtonProps) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const getUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/marketplace/${listingId}`;
    }
    return `/marketplace/${listingId}`;
  };

  useEffect(() => {
    if (!open) return;
    const url = getUrl();
    QRCode.toDataURL(url, {
      width: 220,
      margin: 2,
      color: { dark: "#1C1917", light: "#FAF8F5" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, listingId]);

  const handleCopy = async () => {
    const url = getUrl();
    await navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Listing link copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    const url = getUrl();
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Fallback to modal
      }
    }
    setOpen(true);
  };

  return (
    <div className="flex items-center gap-2">
      <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
        {copied ? (
          <Check className="h-4 w-4 text-green-700" />
        ) : (
          <Copy className="h-4 w-4" />
        )}
        {copied ? "Copied" : "Copy Link"}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button type="button" variant="outline" size="sm">
            <QrCode className="h-4 w-4" />
            QR Share
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Share Listing</DialogTitle>
            <DialogDescription>
              Scan this QR code or copy the URL to share &ldquo;{title}&rdquo;
              with classmates.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center gap-4 py-2">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt={`QR code for ${title}`}
                className="h-52 w-52 rounded-2xl border border-[#E7E1D8] p-2"
              />
            ) : (
              <div className="flex h-52 w-52 items-center justify-center rounded-2xl border border-[#E7E1D8] bg-[#FAF8F5] text-xs text-stone-400">
                Generating QR...
              </div>
            )}

            <div className="flex w-full gap-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={handleCopy}
              >
                <Copy className="h-4 w-4" />
                Copy URL
              </Button>
              <Button
                type="button"
                className="flex-1"
                onClick={handleNativeShare}
              >
                <Share2 className="h-4 w-4" />
                Share
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
