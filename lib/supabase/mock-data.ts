import type { Contact } from "./types";

export const MOCK_CONTACTS: Contact[] = [
  { id: "1", name: "Gruppa s.r.o.", email: "info@gruppa.sk", invoices: 12, status: "active", source: "manual" },
  { id: "2", name: "AutoOps SK", email: "ops@autoops.sk", invoices: 8, status: "active", source: "manual" },
  { id: "3", name: "TechServis Bratislava", email: "faktury@techservis.sk", invoices: 5, status: "active", source: "manual" },
  { id: "4", name: "Slovenské drevo a.s.", email: "ucto@slovenske-drevo.sk", invoices: 23, status: "active", source: "manual" },
  { id: "5", name: "Packeta Partner SK", email: "partner@packeta.sk", invoices: 3, status: "pending", source: "manual" },
  { id: "6", name: "Bazoš Pro účet", email: "pro@bazos.sk", invoices: 0, status: "inactive", source: "manual" },
  { id: "7", name: "Vesper Internal", email: "vesper@gruppa.sk", invoices: 15, status: "active", source: "manual" },
  { id: "8", name: "SLSP Firemný účet", email: "banka@slsp.sk", invoices: 42, status: "active", source: "manual" },
  { id: "9", name: "SuperFaktura Demo", email: "demo@superfaktura.sk", invoices: 7, status: "active", source: "manual" },
  { id: "10", name: "iDoklad Partner", email: "partner@idoklad.sk", invoices: 11, status: "active", source: "manual" },
  { id: "11", name: "Košice Logistics", email: "info@kosice-log.sk", invoices: 4, status: "pending", source: "manual" },
  { id: "12", name: "Žilina Motors", email: "ucto@zilina-motors.sk", invoices: 9, status: "active", source: "manual" },
];
