"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

interface LocalizedLinkProps extends ComponentProps<typeof Link> {}

/**
 * Simple Link wrapper — locale prefixing removed.
 */
export function LocalizedLink(props: LocalizedLinkProps) {
  return <Link {...props} />;
}
