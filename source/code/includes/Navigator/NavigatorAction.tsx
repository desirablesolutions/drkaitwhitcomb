export function NavigatorAction({ label, url, icon, onClick, open, className }: any) {
  const baseClasses =
    "z-50 flex items-center justify-center w-auto h-8 px-3 text-black bg-white/80 border border-gray-700 rounded-full shadow-sm hover:shadow-md shadow-black/20 backdrop-blur-md dark:border-gray-600 dark:bg-neutral-900/80 dark:text-gray-200 dark:hover:text-white focus:ring-4 focus:ring-gray-300 focus:outline-none dark:focus:ring-gray-400 transition-all duration-200 ease-out";
  const visibility = open ? "pointer-events-auto" : "pointer-events-none";

  const content = icon ? (
    <span className="w-5 h-5 flex items-center justify-center" aria-hidden>
      {icon}
    </span>
  ) : (
    <span className="text-sm whitespace-nowrap">{label}</span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        tabIndex={open ? 0 : -1}
        className={`${baseClasses} ${visibility} ${className ?? ""}`}
        onClick={onClick}
        aria-label={label || "action"}
      >
        {content}
      </button>
    );
  }

  return (
    <a
      tabIndex={open ? 0 : -1}
      data-tooltip-target="tooltip-share"
      data-tooltip-placement="left"
      className={`${baseClasses} ${visibility} ${className ?? ""}`}
      href={url}
      aria-label={label || "action"}
    >
      {content}
    </a>
  );
}
