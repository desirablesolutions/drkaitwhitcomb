import BrandingSVG from "@/components/svg/brandingsvg";

const styles = "flex shadow-black/40 shadow-sm ease-in-out items-center justify-center text-white bg-[#C3CFBD] rounded-full p-0 w-11 h-11 overflow-hidden hover:bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-black/40 cursor-grab active:cursor-grabbing";

export function NavigatorCover(
  {
    onPointerDown,
    onMouseEnter,
    title = "Open quick actions",
  }: { onPointerDown?: any; onMouseEnter?: any; title?: string }
) {
  return (
    <button
      type="button"
      aria-controls="navigator-speed-dial"
      className={styles}
      onPointerDown={onPointerDown}
      onMouseEnter={onMouseEnter}
      title={title}
      draggable={false}
    >
      <span className="pointer-events-none flex h-7 w-7 items-center justify-center">
        <BrandingSVG className="h-full w-full block" />
      </span>
    </button>
  );
}
