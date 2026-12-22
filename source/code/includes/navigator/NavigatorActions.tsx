import { NavigatorAction } from "@/includes/navigator/NavigatorAction";

export function NavigatorActions({ actions, open }: any) {
  if (!actions || actions.length === 0) return null;

  return (
    <div
      aria-hidden={!open}
      className={`absolute bottom-full left-1/2 -translate-x-1/2 pb-3 flex flex-col items-center gap-2 transition-all duration-300 ease-out ${
        open
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-2 pointer-events-none"
      }`}
    >
      {actions.map((action: any, idx: number) => (
        <NavigatorAction key={action.label ?? action.url ?? idx} open={open} {...action} />
      ))}
    </div>
  );
}
