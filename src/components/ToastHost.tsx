// Toast island: listens for passlens:toast events from the page script and
// shows them through the shadcn/ui Base UI Toaster.
import { useEffect } from "react";

import { Toaster, toast } from "@/components/ui/toast";

export interface ToastDetail {
  title?: string;
  description?: string;
  type?: string;
}

export function ToastHost() {
  useEffect(() => {
    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<ToastDetail>).detail || {};
      toast.add({
        title: detail.title || "Done",
        description: detail.description,
        type: detail.type || "info",
      });
    };
    window.addEventListener("passlens:toast", onToast);
    return () => window.removeEventListener("passlens:toast", onToast);
  }, []);

  return <Toaster timeout={4500} limit={2} />;
}
