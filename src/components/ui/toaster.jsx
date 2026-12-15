import { Toaster as SonnerToaster } from 'sonner';

export function Toaster() {
  return (
    <SonnerToaster
      position="top-center"
      richColors
      closeButton
      swipeToDismiss={true}
      duration={1500}
      toastOptions={{
        duration: 1500,
        className: 'cursor-grab active:cursor-grabbing transition-transform touch-pan-x pointer-events-auto',
      }}
    />
  );
}

export default Toaster;





