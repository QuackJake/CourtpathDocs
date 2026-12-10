"use client";

import { useRef, useState, type MouseEvent } from "react";

/** Shows the article and opens a picture at full size when it is clicked. */
export function ArticleBody({ html }: { html: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState<string>();

  const onClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    if (target instanceof HTMLImageElement && !target.closest("a")) {
      setZoomed(target.src);
      dialog.current?.showModal();
    }
  };

  return (
    <>
      <div className="article" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />
      <dialog
        ref={dialog}
        onClick={() => dialog.current?.close()}
        className="m-auto max-h-[95vh] max-w-[95vw] cursor-zoom-out rounded-card bg-white p-2 backdrop:bg-black/85"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {zoomed && <img src={zoomed} alt="" className="max-h-[90vh] w-auto" />}
      </dialog>
    </>
  );
}
