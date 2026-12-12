import { ProtegerRuta } from "@/features/auth/components/ProtegerRuta";
import { CrearTicketView } from "@/features/tickets/components/CrearTicketView";
import { MisTicketsView } from "@/features/tickets/components/MisTicketsView";

export default function PanelPage() {
  return (
    <ProtegerRuta>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <p className="font-mono text-xs uppercase tracking-widest text-stone-400">
          Panel · Mesa de soporte
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-stone-900 md:text-3xl">
          Escribe tu solicitud y la IA la clasifica
        </h1>

        <div className="mt-8">
          <CrearTicketView />
        </div>

        <MisTicketsView />
      </div>
    </ProtegerRuta>
  );
}
