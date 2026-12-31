import CarrierPage from "@/components/sections/CarrierPage";
import { RATES_FEATURE } from "@/lib/carrier-pages";
import { Zap, Clock, Globe } from "lucide-react";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Parcelforce integration with your ERP, WMS or store",
  description: "Book Parcelforce Express and Global services from Connexx. Native links to NetSuite, Linnworks and Mintsoft, plus a REST API for ERPs such as Sage or Dynamics.",
  path: "/integrations/carriers/parcel-force",
});

export default function ParcelforcePage() {
  return (
    <CarrierPage
      slug="parcel-force"
      name="Parcelforce"
      logo="/logos/carriers/parcel-force.svg"
      logoBg="#ed2929"
      tagline="Guaranteed timed delivery across the UK, with international services through the Royal Mail Group network."
      description="Parcelforce Worldwide is the express parcel division of Royal Mail Group, specialising in guaranteed timed domestic delivery and a broad range of international services. Its network handles larger and heavier parcels that standard tracked services may not accommodate, with time-critical options ranging from before 9am through to next-day and two-day guarantees. Through ITD, you access Parcelforce's full-service range on rates managed at network scale."
      region="International"
      about={[
        "Parcelforce Worldwide operates as the express parcel division of Royal Mail Group, with a dedicated network of depots and drivers separate from Royal Mail's standard postal operation. It focuses on larger parcels, heavier consignments, and time-critical shipments, serving businesses that need guaranteed delivery windows rather than estimated ones. Internationally, it uses Royal Mail Group's global postal partnerships to reach over 240 countries and territories.",
        "Parcelforce is the carrier of choice for businesses shipping heavier items, typically above 2kg, where a guaranteed time window is required. Its compensation and insurance cover also makes it well-suited to higher-value shipments. For businesses managing a mixed parcel profile, Parcelforce sits alongside lighter-weight tracked services to cover the part of the consignment mix that needs certainty over speed and protection.",
        "Connexx connects Parcelforce to the systems your orders already live in. Oracle NetSuite, Linnworks, Mintsoft, Veeqo, StoreFeeder, Selro and ShipHero have native integrations, with shipment write-back into the ERP. For other ERPs, such as Sage, Microsoft Dynamics, Epicor, SAP Business One, Acumatica or SYSPRO, Parcelforce can be connected through the Connexx REST API or a custom integration, which pulls orders in and writes the Parcelforce label and tracking back. Tell us what you run and we will scope it.",
      ]}
      services={[
        "Express24",
        "Express48",
        "Express9 / Express10",
        "GlobalValue / GlobalExpress",
      ]}
      features={[
        { icon: Clock, title: "Express24", desc: "Guaranteed next working day delivery by 5.30pm. Tracked throughout with signature on delivery available." },
        { icon: Clock, title: "Express48", desc: "Guaranteed 2-day delivery by 5.30pm. Full tracking included. Suited to less urgent shipments where cost is a factor and a delivery guarantee is still required." },
        { icon: Zap, title: "Express9 / Express10", desc: "Timed guaranteed delivery by 9am or 10am the next working day. For time-critical business shipments where the delivery window is a hard requirement." },
        { icon: Globe, title: "GlobalValue / GlobalExpress", desc: "International services covering 240+ countries. GlobalValue provides cost-effective international delivery from 4 working days; GlobalExpress provides faster time-definite international delivery via the Royal Mail Group network." },
        RATES_FEATURE,
      ]}
      faqs={[
        {
          question: "Can I connect Parcelforce to my ERP?",
          answer: "Yes, through Connexx. Oracle NetSuite, Linnworks, Mintsoft, Veeqo, StoreFeeder, Selro and ShipHero have native integrations, and shipment write-back into the ERP is included on every native integration. If your ERP does not have a native integration, the Connexx REST API supports any system that can call HTTPS and receive webhooks.",
        },
        {
          question: "Can Connexx connect Parcelforce to Sage, Microsoft Dynamics or Epicor?",
          answer: "These ERPs are not native integrations. They can be connected through the Connexx REST API or a custom integration, which would pull orders in and write the Parcelforce label and tracking back. Bring your ERP and its version number to a call and we will scope the link.",
        },
        {
          question: "Is there a Parcelforce API through Connexx?",
          answer: "Yes. The Connexx REST API covers shipment creation, rate comparison across every connected carrier, label generation and tracking, with webhook events for the full shipment lifecycle. Parcelforce is one of the connected carriers. Documentation, schema reference and code samples are in the developer centre at itdglobal.com/help/developers.",
        },
        {
          question: "Which Parcelforce services can I book through ITD?",
          answer: "Express24 (next working day by 5.30pm), Express48 (two working days by 5.30pm), Express9 and Express10 (next working day by 9am or 10am), and GlobalValue and GlobalExpress for international delivery.",
        },
      ]}
    />
  );
}
