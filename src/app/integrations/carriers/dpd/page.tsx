import CarrierPage from "@/components/sections/CarrierPage";
import { RATES_FEATURE } from "@/lib/carrier-pages";
import { Clock, Truck, Globe } from "lucide-react";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "DPD integration with your ERP, WMS or store",
  description: "Book DPD Next Day, Two Day and Classic from Connexx. Native links to NetSuite, Linnworks and Mintsoft, plus an API for Sage, SYSPRO or Dynamics.",
  path: "/integrations/carriers/dpd",
});

export default function DpdPage() {
  return (
    <CarrierPage
      slug="dpd"
      name="DPD"
      logo="/logos/carriers/dpd-tile-fill.png"
      tagline="Precise tracked delivery across the UK and into Europe, with one-hour delivery windows as standard."
      description="DPD is one of the UK's most recognised parcel carriers, known for its Predict service, which gives recipients a one-hour delivery window on the morning of delivery. It operates one of the largest depot networks in the UK and offers both domestic next-day services and a strong European road and air network. Through ITD, you access DPD's service range on rates built across the network, with carrier management handled on your behalf."
      region="Domestic"
      about={[
        "DPD UK operates from 68 depots across the country, delivering over 4.8 million parcels each day. Part of DPDgroup, one of Europe's largest parcel networks, it provides domestic next-day services alongside road and air services into more than 230 international destinations. Its Predict notification system, which gives customers a one-hour delivery slot via SMS or app, has made it a preferred carrier for businesses where customer delivery experience matters.",
        "DPD is particularly well-suited to businesses shipping heavier or higher-value parcels where delivery precision is important. Its one-hour window and live driver tracking reduce failed delivery rates significantly compared to standard carriers, which translates directly into fewer customer service contacts and lower redelivery costs. For businesses who need that level of service at scale, rate access matters as much as the service itself.",
        "Connexx connects DPD to the systems your orders already live in. Oracle NetSuite, Linnworks, Mintsoft, Veeqo, StoreFeeder, Selro and ShipHero have native integrations, with shipment write-back into the ERP. For other ERPs, such as Sage 50, Sage 300, Sage X3 or Sage Intacct, SYSPRO, Epicor, Microsoft Dynamics, Acumatica or IBM i (AS/400) systems, DPD can be connected through the Connexx REST API or a custom integration, which pulls orders in and writes the DPD label and tracking back. Tell us what you run and we will scope it.",
      ]}
      services={[
        "DPD Next Day",
        "DPD Two Day",
        "DPD Saturday",
        "DPD Classic (European)",
      ]}
      features={[
        { icon: Clock, title: "DPD Next Day", desc: "Guaranteed next working day delivery across the UK. Customers receive a one-hour delivery window via SMS or app on the morning of delivery, with live driver tracking." },
        { icon: Clock, title: "DPD Two Day", desc: "Guaranteed 2-day delivery with the same Predict notification and tracking. A cost-effective option for non-urgent shipments where delivery precision is still required." },
        { icon: Truck, title: "DPD Saturday", desc: "Weekend delivery for customers who are unavailable during the working week. Extends next-day service coverage into Saturday with the same tracking experience." },
        { icon: Globe, title: "DPD Classic (European)", desc: "Road-based delivery into 24 European countries in 1-4 working days. Cost-effective for regular European volume where transit time flexibility is acceptable." },
        RATES_FEATURE,
      ]}
      faqs={[
        {
          question: "Can I connect DPD to my ERP?",
          answer: "Yes, through Connexx. Oracle NetSuite, Linnworks, Mintsoft, Veeqo, StoreFeeder, Selro and ShipHero have native integrations, and shipment write-back into the ERP is included on every native integration. If your ERP does not have a native integration, the Connexx REST API supports any system that can call HTTPS and receive webhooks.",
        },
        {
          question: "Is there a DPD NetSuite integration?",
          answer: "Yes. NetSuite is a native Connexx integration: orders pull in, DPD labels print on ITD's rates, and the carrier and tracking number write back into NetSuite.",
        },
        {
          question: "Can Connexx connect DPD to Sage, SYSPRO, Epicor or Microsoft Dynamics?",
          answer: "These ERPs are not native integrations. They can be connected through the Connexx REST API or a custom integration, which would pull orders in and write the DPD label and tracking back. Bring your ERP and its version number to a call and we will scope the link.",
        },
        {
          question: "Is there a DPD API through Connexx?",
          answer: "Yes. The Connexx REST API covers shipment creation, rate comparison across every connected carrier, label generation and tracking, with webhook events for the full shipment lifecycle. DPD is one of the connected carriers. Documentation, schema reference and code samples are in the developer centre at itdglobal.com/help/developers.",
        },
        {
          question: "Which DPD services can I book through ITD?",
          answer: "DPD Next Day, DPD Two Day, DPD Saturday and DPD Classic for road delivery into 24 European countries.",
        },
      ]}
    />
  );
}
