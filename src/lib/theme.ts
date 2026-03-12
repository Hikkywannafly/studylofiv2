/**
 * Lofi Theme Design Tokens
 */

export const theme = {
  bg: {
    base: "bg-background",
    card: "bg-card",
    muted: "bg-muted",
    accent: "bg-accent",
    primary: "bg-primary",
    secondary: "bg-secondary",
  },
  text: {
    base: "text-foreground",
    card: "text-card-foreground",
    muted: "text-muted-foreground",
    accent: "text-accent-foreground",
    primary: "text-primary",
  },
  border: {
    default: "border-border",
    input: "border-input",
  },
  patterns: {
    card: "bg-card text-card-foreground border border-border rounded-lg",
    input: "bg-background border-input",
    button: {
      primary: "bg-primary text-primary-foreground hover:bg-primary/90",
      secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
      outline:
        "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
      ghost: "hover:bg-accent hover:text-accent-foreground",
    },
  },
} as const;

export const { bg, text, border, patterns } = theme;

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
