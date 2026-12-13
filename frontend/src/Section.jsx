import { useEffect, useLayoutEffect, useRef } from "react";

// A collapsible panel: the heading holds a real <button> with aria-expanded
// (the WAI-ARIA disclosure pattern), so it works with Tab/Enter/Space and
// screen readers still find every section by heading.
//
// Closed content gets hidden="until-found": in Chromium, find-in-page still
// searches it and fires "beforematch", which opens the panel. Other browsers
// treat it as plain `hidden`. React 18 can't render that value, so it's set
// through a ref.
export default function Section({ id, title, meta, open, onToggle, className = "", children }) {
  const panel = useRef(null);

  useLayoutEffect(() => {
    const el = panel.current;
    if (open) el.removeAttribute("hidden");
    else el.setAttribute("hidden", "until-found");
  }, [open]);

  useEffect(() => {
    const el = panel.current;
    const reveal = () => onToggle(true);
    el.addEventListener("beforematch", reveal);
    return () => el.removeEventListener("beforematch", reveal);
  }, [onToggle]);

  return (
    <section
      id={id}
      className={`mb-8 scroll-mt-4 last-of-type:mb-0 border-4 border-black bg-[#fffaf0] shadow-[8px_8px_0_#000] ${className}`}
    >
      <h2 className="text-4xl uppercase tracking-wider">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={() => onToggle(!open)}
          className="group grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 p-4 text-left uppercase tracking-wider focus-visible:outline-3 focus-visible:-outline-offset-8 focus-visible:outline-dashed focus-visible:outline-[#1d4ed8] sm:px-6 sm:py-5"
        >
          <span className="decoration-2 underline-offset-[6px] group-hover:underline">{title}</span>
          {meta && (
            <span className="col-start-1 text-lg normal-case tracking-normal text-[#374151]">
              {meta}
            </span>
          )}
          <span
            aria-hidden="true"
            className={`col-start-2 row-span-2 row-start-1 grid size-11 place-items-center border-[3px] border-black text-3xl shadow-[3px_3px_0_#000] ${
              open ? "bg-[#ffcf56]" : "bg-[#87d8ff]"
            }`}
          >
            {open ? "−" : "+"}
          </span>
        </button>
      </h2>
      <div id={`${id}-panel`} ref={panel}>
        <div className="px-4 pb-4 sm:px-6 sm:pb-6">{children}</div>
      </div>
    </section>
  );
}
