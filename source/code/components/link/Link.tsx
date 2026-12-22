import type { AnchorHTMLAttributes, ReactNode } from "react";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  url?: string;
  children?: ReactNode;
}

export default function Link({ url, href, className, children, ...rest }: LinkProps) {
  return (
    <a href={url ?? href} className={className} {...rest}>
      {children}
    </a>
  );
}