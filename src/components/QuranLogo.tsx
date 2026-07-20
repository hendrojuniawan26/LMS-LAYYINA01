import React from "react";

interface QuranLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

export default function QuranLogo({ className = "", size = "md" }: QuranLogoProps) {
  const dimensions = {
    sm: "h-8 w-8",
    md: "h-12 w-12",
    lg: "h-16 w-16",
    xl: "h-24 w-24",
  };

  return (
    <img
      src="/logo_pesantren_official.jpg"
      alt="Logo Pesantren Nur Muhammad"
      className={`${dimensions[size]} ${className} rounded-full object-cover shadow-md border border-emerald-500/20`}
      referrerPolicy="no-referrer"
      id="app-official-logo"
    />
  );
}
