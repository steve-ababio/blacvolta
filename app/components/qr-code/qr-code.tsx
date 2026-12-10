"use client";

import React from "react";
import { QRCodeSVG } from 'qrcode.react';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  className?: string;
  fgColor?: string;
  bgColor?: string;
  marginSize?: number;
}

export default function QrCodeSvg({
  value,
  size = 144,
  className = "",
  fgColor = "#000000",
  bgColor = "#FFFFFF",
  marginSize,
}: QrCodeSvgProps) {

  return (
     <QRCodeSVG
        value={value}
        size={size}
        level="H"
        marginSize={marginSize ?? (bgColor === "transparent" ? 0 : 4)}
        bgColor={bgColor}
        fgColor={fgColor}
        className={className}
      />
  );
}
