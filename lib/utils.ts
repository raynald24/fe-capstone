import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const cleanIOCValue = (value: string) => {
  return value.replace(/[\[\]\s]/g, ".").replace(/\.{2,}/g, ".");
};

export const detectIOCType = (value: string): string => {
  const cleanValue = cleanIOCValue(value);
  const ipPattern =
    /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  const domainPattern =
    /^(?!:\/\/)([a-zA-Z0-9-_]+\.)*[a-zA-Z0-9][a-zA-Z0-9-_]+\.[a-zA-Z]{2,}$/;
  const sha256Pattern = /^[a-fA-F0-9]{64}$/;
  const md5Pattern = /^[a-fA-F0-9]{32}$/;
  const sha1Pattern = /^[a-fA-F0-9]{40}$/;
  const urlPattern = /^https?:\/\//;

  if (ipPattern.test(cleanValue)) return "ip_addresses";
  if (
    sha256Pattern.test(cleanValue) ||
    md5Pattern.test(cleanValue) ||
    sha1Pattern.test(cleanValue)
  )
    return "files";
  if (urlPattern.test(cleanValue)) return "urls";
  if (domainPattern.test(cleanValue)) return "domains";
  return "unknown";
};
