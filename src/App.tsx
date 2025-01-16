import { FloatingOverlay } from "@floating-ui/react";
import {
  type DetectOverflowOptions,
  type Middleware,
  autoUpdate,
  detectOverflow,
  offset,
  useClick,
  useDismiss,
  useFloating,
  useFocus,
  useInteractions,
  useRole,
} from "@floating-ui/react";
import { useState } from "react";

export default function App() {
  const [open, setOpen] = useState(false);
  const [ref, setRef] = useState<HTMLDivElement | null>(null);

  const detectOverflowOptions: DetectOverflowOptions = {
    boundary: ref ?? undefined,
    padding: 16,
  };

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    middleware: [offset(8), betterpop(detectOverflowOptions)],
    whileElementsMounted: autoUpdate,
  });

  const focus = useFocus(context);
  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context);

  const { getReferenceProps, getFloatingProps } = useInteractions([
    focus,
    click,
    dismiss,
    role,
  ]);

  return (
    <div
      ref={setRef}
      className="h-[600px] w-[400px] overflow-auto border-2 border-black p-6"
    >
      <div className="flex h-[1200px] flex-col justify-center">
        <button
          ref={refs.setReference}
          type="button"
          className="rounded-md bg-blue-500 px-4 py-2 text-white"
          onClick={() => setOpen((prev) => !prev)}
          {...getReferenceProps()}
        >
          Click me
        </button>
        {open && (
          <FloatingOverlay lockScroll>
            <div
              ref={refs.setFloating}
              style={floatingStyles}
              className="h-80 w-64 rounded-md bg-red-300 p-2 shadow-md"
              {...getFloatingProps()}
            >
              Floating content
            </div>
          </FloatingOverlay>
        )}
      </div>
    </div>
  );
}

function betterpop(detectOverflowOptions: DetectOverflowOptions): Middleware {
  return {
    name: "betterpop",
    options: detectOverflowOptions,
    fn: async (state) => {
      const overflow = await detectOverflow(state, detectOverflowOptions);
      if (overflow.bottom > 0) {
        return { reset: { placement: "top" } };
      }

      if (state.placement === "top" && overflow.top > 0) {
        const { reference, floating } = state.rects;
        // biome-ignore format: formula
        return {
          x: (reference.width / 2 + reference.x) - (floating.width / 2 + floating.x),
          y: ((reference.y + reference.height / 2 - floating.height / 2)),
        };
      }

      return state;
    },
  };
}
