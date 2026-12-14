import { ProtegerRuta } from "@/features/auth/components/ProtegerRuta";
import { CrearTicketView } from "@/features/tickets/components/CrearTicketView";
import { MisTicketsView } from "@/features/tickets/components/MisTicketsView";
import { ResumenMisTickets } from "@/features/tickets/components/ResumenMisTickets";

export default function PanelPage() {
  return (
    <ProtegerRuta>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <p className="text-sm text-slate-500">Centro de soporte</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
          Escribe tu solicitud y el equipo la recibe clasificada
        </h1>

        <div className="mt-8">
          <ResumenMisTickets />
        </div>

        <CrearTicketView />

        <MisTicketsView />
      </div>
    </ProtegerRuta>
  );
}
