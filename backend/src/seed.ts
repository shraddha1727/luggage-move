import bcrypt from "bcryptjs";
import { prisma } from "./db";
import { estimate, type AreaId, type BagSize } from "./pricing";

const STATUS_FLOW = ["requested", "assigned", "picked_up", "in_transit", "delivered"];
const NOTES: Record<string, string> = {
  requested: "Booking created",
  assigned: "Partner assigned to your move",
  picked_up: "Bags picked up from your doorstep",
  in_transit: "Bags are on the pooled van, heading to drop",
  delivered: "Bags delivered. Thanks for moving with Bagwala!",
};

function dayOffset(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

async function main() {
  await prisma.bookingEvent.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);
  const customer = await prisma.user.create({
    data: { email: "customer@demo.com", name: "Riya Sharma", phone: "+91 98200 11111", role: "customer", passwordHash },
  });
  const customer2 = await prisma.user.create({
    data: { email: "aman@demo.com", name: "Aman Kulkarni", phone: "+91 98200 33333", role: "customer", passwordHash },
  });
  const partner = await prisma.user.create({
    data: { email: "partner@demo.com", name: "Suresh Patil", phone: "+91 98200 22222", role: "partner", passwordHash },
  });
  await prisma.user.create({
    data: { email: "partner2@demo.com", name: "Imran Shaikh", phone: "+91 98200 44444", role: "partner", passwordHash },
  });

  type Seed = {
    code: string;
    customerId: string;
    from: AreaId;
    to: AreaId;
    pickupAddress: string;
    dropAddress: string;
    bags: number;
    size: BagSize;
    day: number;
    slot: string;
    status: string;
    paid: boolean;
    partner?: boolean;
  };

  const seeds: Seed[] = [
    { code: "BW-DEMO01", customerId: customer.id, from: "andheri", to: "colaba", pickupAddress: "Flat 402, Lokhandwala Complex, Andheri West", dropAddress: "Sea View Hostel, Colaba Causeway", bags: 3, size: "medium", day: -3, slot: "09:00-11:00", status: "delivered", paid: true, partner: true },
    { code: "BW-DEMO02", customerId: customer.id, from: "bandra", to: "powai", pickupAddress: "12 Pali Hill Road, Bandra West", dropAddress: "Hiranandani Gardens, Powai", bags: 2, size: "large", day: 0, slot: "11:00-13:00", status: "in_transit", paid: true, partner: true },
    { code: "BW-DEMO03", customerId: customer.id, from: "dadar", to: "thane", pickupAddress: "Shivaji Park, Dadar West", dropAddress: "Ghodbunder Road, Thane West", bags: 4, size: "small", day: 1, slot: "15:00-17:00", status: "requested", paid: true },
    { code: "BW-DEMO04", customerId: customer2.id, from: "cst", to: "borivali", pickupAddress: "CST Station, Platform 18 exit", dropAddress: "IC Colony, Borivali West", bags: 2, size: "medium", day: 1, slot: "07:00-09:00", status: "requested", paid: true },
    { code: "BW-DEMO05", customerId: customer2.id, from: "kurla", to: "navi-mumbai", pickupAddress: "Phoenix Marketcity, Kurla", dropAddress: "Sector 17, Vashi, Navi Mumbai", bags: 5, size: "large", day: 2, slot: "17:00-19:00", status: "requested", paid: true },
    { code: "BW-DEMO06", customerId: customer2.id, from: "powai", to: "andheri", pickupAddress: "IIT Main Gate, Powai", dropAddress: "Marol Naka, Andheri East", bags: 1, size: "small", day: -1, slot: "13:00-15:00", status: "delivered", paid: true, partner: true },
  ];

  for (const s of seeds) {
    const est = estimate(s.from, s.to, s.bags, s.size);
    const upto = STATUS_FLOW.indexOf(s.status);
    const base = new Date();
    base.setDate(base.getDate() + Math.min(s.day, 0) - 1);
    await prisma.booking.create({
      data: {
        trackingCode: s.code,
        customerId: s.customerId,
        partnerId: s.partner ? partner.id : null,
        pickupArea: s.from,
        dropArea: s.to,
        pickupAddress: s.pickupAddress,
        dropAddress: s.dropAddress,
        bagCount: s.bags,
        bagSize: s.size,
        pickupDate: dayOffset(s.day),
        timeSlot: s.slot,
        distanceKm: est.distanceKm,
        price: est.price,
        cabFare: est.cabFare,
        partnerEarning: est.partnerEarning,
        status: s.status,
        paymentStatus: s.paid ? "paid" : "pending",
        paymentRef: s.paid ? `MOCKPAY-UPI-SEED${s.code.slice(-2)}` : null,
        events: {
          create: STATUS_FLOW.slice(0, upto + 1).map((st, i) => ({
            status: st,
            note: NOTES[st],
            createdAt: new Date(base.getTime() + i * 45 * 60 * 1000),
          })),
        },
      },
    });
  }

  console.log("Seeded users: customer@demo.com, aman@demo.com, partner@demo.com, partner2@demo.com (password123)");
  console.log(`Seeded ${seeds.length} bookings. Try tracking code BW-DEMO02.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
