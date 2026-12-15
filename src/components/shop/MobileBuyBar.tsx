import { formatPrice } from "@/lib/utils";
import { productWhatsAppUrl } from "@/lib/whatsapp";
import { purchaseEligible } from "@/lib/purchase";

type Props = {
  product: {
    name: string;
    price: number;
    active: boolean;
    stock: number;
    motorPower?: number | null;
  };
};

/**
 * Barra de CTA fija inferior SOLO en móvil para la ficha de producto:
 * precio siempre visible + "Comprar" (ancla a las acciones de compra) +
 * reserva por WhatsApp con mensaje pre-rellenado (producto, potencia y precio).
 * En escritorio no se muestra (la columna de compra ya es sticky).
 */
export function MobileBuyBar({ product }: Props) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 lg:hidden border-t border-border bg-bg-primary/95 backdrop-blur-xl"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] uppercase tracking-wider text-text-muted font-mono">{product.name}</p>
          <p className="price-mono text-2xl leading-none">
            {formatPrice(product.price)}
            <span className="currency">€</span>
          </p>
        </div>
        <a
          href={productWhatsAppUrl(product)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${product.stock > 0 ? "Reservar" : "Preguntar por"} ${product.name} por WhatsApp`}
          className="w-11 h-11 shrink-0 rounded-md flex items-center justify-center"
          style={{ background: "#25D366" }}
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white" aria-hidden="true">
            <path d="M.057 24l1.687-6.163a11.867 11.867 0 0 1-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 0 1 8.413 3.488 11.824 11.824 0 0 1 3.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 0 1-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.207-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
          </svg>
        </a>
        {purchaseEligible(product, true) ? <a href="#comprar" className="btn-primary shrink-0 px-5 py-3 text-sm">Comprar</a> : <span className="btn-outline shrink-0 px-5 py-3 text-sm">{product.stock <= 0 ? 'Sin stock' : 'Consultar'}</span>}
      </div>
    </div>
  );
}
