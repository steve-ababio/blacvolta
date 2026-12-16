
"use client";

import React, { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";

interface QrCodeSvgProps {
  value: string;
  size?: number;
  className?: string;
  fgColor?: string;
  bgColor?: string;
  marginSize?: number;
}

function normalizeQrInput(value: unknown): string {
  if (typeof value === "string") return value.trim();

  if (value && typeof value === "object") {
    try {
      return JSON.stringify(value);
    } catch {
      return "";
    }
  }

  return value == null ? "" : String(value);
}

export default function QrCodeSvg({
  value,
  size = 300,
  className = "",
  fgColor = "#000000",
  bgColor = "#FFFFFF",
  marginSize = 4,
}: QrCodeSvgProps) {
  const qrValue = useMemo(() => normalizeQrInput(value), [value]);
  const [dataUrl, setDataUrl] = useState<string>("");
  const [hasError, setHasError] = useState(false);

  useEffect(()=>{
    console.log("value: ",encodeURIComponent(value));
  },[])
  useEffect(() => {
    
    if (!qrValue) {
      setDataUrl("");
      setHasError(false);
      return;
    }

    let cancelled = false;
    setHasError(false);

    QRCode.toDataURL(encodeURIComponent(qrValue), {
      width: size,
      margin: marginSize,
      errorCorrectionLevel: "M",
      color: {
        dark: fgColor,
        light: bgColor,
      },
    })
      .then((url) => {
        if (!cancelled) {
          setDataUrl(url);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDataUrl("");
          setHasError(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [qrValue, size, marginSize, fgColor, bgColor]);

  if (!qrValue || hasError) {
    return <div>Invalid QR code data</div>;
  }

  if (!dataUrl) {
    return (
      <div
        aria-hidden="true"
        style={{
          width: `min(100%, ${size}px)`,
          aspectRatio: "1 / 1",
          backgroundColor: bgColor,
        }}
        className={className}
      />
    );
  }

  return (
    <img
      src={dataUrl}
      alt="Ticket QR code"
      width={size}
      height={size}
      style={{ imageRendering: "pixelated" }}
      className={className}
    />
  );
}
