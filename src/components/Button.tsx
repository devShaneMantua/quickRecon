interface ButtonProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

const STYLES = {
  base: "px-6 py-3 rounded-lg font-medium transition-colors",
  primary: "bg-green-600 text-white hover:bg-green-700",
  secondary: "bg-white border-2 border-green-600 text-green-600 hover:bg-green-50",
};

export default function Button({
  children,
  variant = "primary",
  onClick,
  className = "",
  type = "button",
  disabled = false,
}: ButtonProps) {
  const variantStyle = STYLES[variant];

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${STYLES.base} ${variantStyle} ${className} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}