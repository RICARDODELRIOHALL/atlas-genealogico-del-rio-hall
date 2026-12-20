import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type PortraitProps = { src: string; alt: string; width: number; height: number; className?: string };

export function PortraitPreview({src, alt, width, height, className = ""}: PortraitProps) {
  return <Dialog>
    <DialogTrigger asChild>
      <button type="button" aria-label={"Ampliar retrato: " + alt}
        className={"nodrag nopan nowheel portrait-trigger shrink-0 cursor-zoom-in rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold " + className}
        onClick={event => event.stopPropagation()} onPointerDown={event => event.stopPropagation()}
        onDoubleClick={event => event.stopPropagation()}>
        <img src={src} alt={alt} width={width} height={height} className="block h-auto max-h-full w-full object-contain" loading="lazy" decoding="async" draggable={false} />
      </button>
    </DialogTrigger>
    <DialogContent closeLabel="Cerrar retrato" className="w-[min(90vw,320px)] rounded-lg [&>button]:grid [&>button]:size-11 [&>button]:place-items-center [&>button]:right-1 [&>button]:top-1" onClick={event => event.stopPropagation()} onPointerDown={event => event.stopPropagation()}>
      <DialogTitle className="pr-7 text-base">Retrato ampliado</DialogTitle>
      <DialogDescription className="sr-only">{alt}</DialogDescription>
      <img src={src} alt={alt} className="mx-auto block max-h-[65dvh] w-[250px] max-w-full rounded object-contain" draggable={false} />
    </DialogContent>
  </Dialog>;
}
