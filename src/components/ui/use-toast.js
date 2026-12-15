import { toast as sonnerToast } from "sonner";

export const toast = (options) => {
  if (typeof options === "string") {
    return sonnerToast(options, { duration: 1500, dismissible: true });
  }
  const { title, description, variant, duration = 1500 } = options || {};
  if (variant === "destructive") {
    return sonnerToast.error(title || "Error", { description, duration, dismissible: true });
  }
  return sonnerToast(title || "Notice", { description, duration, dismissible: true });
};

toast.success = (title, description) => {
  const msg = typeof title === "string" && !title.startsWith("✓") ? `✓ ${title}` : title;
  const desc = typeof description === "string" ? { description, duration: 1500, dismissible: true } : { ...(description || {}), duration: 1500, dismissible: true };
  return sonnerToast.success(msg, desc);
};

toast.error = (title, description) => {
  const desc = typeof description === "string" ? { description, duration: 1800, dismissible: true } : { ...(description || {}), duration: 1800, dismissible: true };
  return sonnerToast.error(title, desc);
};

toast.info = (title, description) => {
  const desc = typeof description === "string" ? { description, duration: 1500, dismissible: true } : { ...(description || {}), duration: 1500, dismissible: true };
  return sonnerToast(title, desc);
};

export const useToast = () => {
  return {
    toast,
    dismiss: (id) => sonnerToast.dismiss(id),
  };
};


