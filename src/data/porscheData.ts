/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CarColor {
  id: string;
  name: string;
  hex: string;
  type: "Metallic" | "Solid" | "Special";
  price: number;
}

export interface WheelConfig {
  id: string;
  name: string;
  imgUrl?: string;
  price: number;
}

export interface CaliperColor {
  id: string;
  name: string;
  hex: string;
  type: string;
}

export interface TechnicalSpec {
  label: string;
  value: string;
  icon: string;
  category: "Performance" | "Engine" | "Transmission" | "Dimension";
}

export interface PorscheModel {
  id: string;
  name: string;
  subName: string;
  tagline: string;
  basePrice: number;
  featuredImg: string;
  description: string;
  specs: TechnicalSpec[];
  colors: CarColor[];
  wheels: WheelConfig[];
  calipers: CaliperColor[];
  hasDecalOption: boolean;
}

export const PORSCHE_MODELS: PorscheModel[] = [
  {
    id: "911-gt3rs",
    name: "911 GT3 RS",
    subName: "Generation 992",
    tagline: "Born for the track, authorized for the road.",
    basePrice: 9800000000, // Rp 9.8 Miliar
    featuredImg: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=1200", 
    description: "The ultimate track weapon with advanced aerodynamics, a 4.0-liter naturally aspirated boxer engine producing 525 PS, and a real-world racing soul.",
    hasDecalOption: true,
    specs: [
      { label: "Tenaga Maksimum", value: "525 PS (386 kW)", icon: "Zap", category: "Engine" },
      { label: "0 - 100 km/h", value: "3.2 detik", icon: "Timer", category: "Performance" },
      { label: "Kecepatan Maksimum", value: "296 km/h", icon: "Gauge", category: "Performance" },
      { label: "Sistem Transmisi", value: "7-speed PDK", icon: "Settings2", category: "Transmission" },
      { label: "Mesin", value: "4.0L Naturally Aspirated Boxer-6", icon: "Flame", category: "Engine" },
      { label: "Torsi Maksimum", value: "465 Nm pada 6.300 rpm", icon: "Activity", category: "Performance" },
      { label: "Berat Kosong (DIN)", value: "1.450 kg", icon: "Scale", category: "Dimension" },
      { label: "Drivetrain", value: "Rear-Wheel Drive (RWD)", icon: "Compass", category: "Transmission" }
    ],
    colors: [
      { id: "guards-red", name: "Guards Red", hex: "#D62229", type: "Solid", price: 0 },
      { id: "shark-blue", name: "Shark Blue", hex: "#006BB6", type: "Special", price: 120000000 },
      { id: "lizard-green", name: "Python Green", hex: "#29A549", type: "Special", price: 120000000 },
      { id: "gt-silver", name: "GT Silver Metallic", hex: "#9AA0A6", type: "Metallic", price: 65000000 },
      { id: "black", name: "Jet Black Metallic", hex: "#121314", type: "Metallic", price: 65000000 },
      { id: "crayon", name: "Crayon", hex: "#C7C9CC", type: "Special", price: 120000000 }
    ],
    wheels: [
      { id: "gt3-lightweight", name: "20/21-inch GT3 RS Forged Lightweight", price: 0 },
      { id: "gt3-magnesium", name: "20/21-inch GT3 RS Magnesium (Weissach Package)", price: 340000000 },
      { id: "gt3-pyro-red", name: "20/21-inch Forged in Pyro Red", price: 85000000 }
    ],
    calipers: [
      { id: "pccb-yellow", name: "Porsche Ceramic Composite Brake (Yellow)", hex: "#EBBE1C", type: "PCCB" },
      { id: "steel-red", name: "High-Performance Steel Brake (Red)", hex: "#CE1A2B", type: "Standard" },
      { id: "pccb-black", name: "PCCB painted in High-Gloss Black", hex: "#1A1A1A", type: "Custom" }
    ]
  },
  {
    id: "taycan-turbos",
    name: "Taycan Turbo S",
    subName: "All-Electric Performance",
    tagline: "Soul, electrified. Experience the iconic power of Porsche, in pure electric form.",
    basePrice: 4800000000, // Rp 4.8 Miliar
    featuredImg: "https://images.unsplash.com/photo-1611245801312-5134db9759ee?auto=format&fit=crop&q=80&w=1200",
    description: "The peak of electric driving dynamics. Instant torque, breathtaking performance, and overboost power of up to 761 PS delivering 0-100 km/h in 2.8 seconds.",
    hasDecalOption: false,
    specs: [
      { label: "Tenaga Overboost", value: "Up to 761 PS", icon: "Zap", category: "Engine" },
      { label: "0 - 100 km/h", value: "2.8 detik", icon: "Timer", category: "Performance" },
      { label: "Kecepatan Maksimum", value: "260 km/h", icon: "Gauge", category: "Performance" },
      { label: "Jarak Tempuh WLTP", value: "412 - 450 km", icon: "Milestone", category: "Performance" },
      { label: "Kapasitas Baterai", value: "93.4 kWh (Performance Plus)", icon: "Battery", category: "Engine" },
      { label: "Sistem Pengisian", value: "800V Architecture DC Turbo Charge", icon: "ZapOff", category: "Transmission" },
      { label: "Sistem Penggerak", value: "All-Wheel Drive (AWD)", icon: "Compass", category: "Transmission" },
      { label: "Torsi Maksimum", value: "1.050 Nm", icon: "Activity", category: "Performance" }
    ],
    colors: [
      { id: "frozen-berry", name: "Frozen Berry Metallic", hex: "#BA9AA3", type: "Metallic", price: 65000000 },
      { id: "gentian-blue", name: "Gentian Blue Metallic", hex: "#132D55", type: "Metallic", price: 0 },
      { id: "mamba-green", name: "Mamba Green Metallic", hex: "#1D7541", type: "Metallic", price: 65000000 },
      { id: "carrara-white", name: "Carrara White Metallic", hex: "#ECEFF1", type: "Solid", price: 0 },
      { id: "volcano-grey", name: "Volcano Grey Metallic", hex: "#525B62", type: "Metallic", price: 65000000 }
    ],
    wheels: [
      { id: "mission-e", name: "21-inch Mission E Design Wheels", price: 90000000 },
      { id: "taycan-exclusive", name: "21-inch Taycan Exclusive Design Aeroblade Carbon", price: 165000000 },
      { id: "taycan-sport", name: "20-inch Taycan Turbo Aero Wheels", price: 0 }
    ],
    calipers: [
      { id: "pccb-yellow", name: "Porsche Ceramic Composite Brake (Yellow)", hex: "#EBBE1C", type: "PCCB" },
      { id: "pscb-white", name: "Porsche Surface Coated Brake (White)", hex: "#F3F4F6", type: "PSCB" },
      { id: "acid-green", name: "Acid Green Performance Brake (Hybrid Look)", hex: "#8AEE2C", type: "Custom" }
    ]
  },
  {
    id: "cayenne-hybrid",
    name: "Cayenne Turbo E-Hybrid",
    subName: "High-Performance SUV",
    tagline: "More sports car than ever before. More intelligent, more powerful.",
    basePrice: 4200000000, // Rp 4.2 Miliar
    featuredImg: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=1200",
    description: "The most powerful Cayenne ever. Combines a highly versatile, luxurious SUV frame with a 4.0-liter V8 engine and progressive hybrid electric powertrain delivering 739 PS combined.",
    hasDecalOption: false,
    specs: [
      { label: "Tenaga Gabungan", value: "739 PS (544 kW)", icon: "Zap", category: "Engine" },
      { label: "0 - 100 km/h", value: "3.7 detik", icon: "Timer", category: "Performance" },
      { label: "Kecepatan Maksimum", value: "295 km/h", icon: "Gauge", category: "Performance" },
      { label: "Jarak Tempuh Listrik murni", value: "Up to 82 km (EAER)", icon: "Milestone", category: "Performance" },
      { label: "Mesin Utama", value: "4.0L v8 Twin-Turbo Engine", icon: "Flame", category: "Engine" },
      { label: "Kapasitas Bagasi", value: "622 Liter (Rear Seats Up)", icon: "Cuboid", category: "Dimension" },
      { label: "Sistem Penggerak", value: "Standard Active All-Wheel Drive", icon: "Compass", category: "Transmission" },
      { label: "Sistem Kenyamanan", value: "Adaptive Air Suspension with PASM", icon: "Shield", category: "Transmission" }
    ],
    colors: [
      { id: "algarve-blue", name: "Algarve Blue Metallic", hex: "#1A2535", type: "Metallic", price: 0 },
      { id: "chromite-black", name: "Chromite Black Metallic", hex: "#17181C", type: "Metallic", price: 0 },
      { id: "montego-blue", name: "Montego Blue Metallic", hex: "#2C6E80", type: "Metallic", price: 65000000 },
      { id: "carmine-red", name: "Carmine Red Special Color", hex: "#9E0E12", type: "Special", price: 120000000 },
      { id: "neodyme", name: "Cashmere Beige Metallic", hex: "#BDAC95", type: "Metallic", price: 65000000 }
    ],
    wheels: [
      { id: "cayenne-sport", name: "21-inch RS Spyder Design Wheels", price: 0 },
      { id: "cayenne-exclusive", name: "22-inch Sport Design Wheels in High Gloss Black", price: 110000000 },
      { id: "cayenne-gt", name: "22-inch GT Design Wheels in Satin Neodyme", price: 180000000 }
    ],
    calipers: [
      { id: "acid-green", name: "E-Hybrid Acid Green Brake", hex: "#8AEE2C", type: "Standard" },
      { id: "pccb-yellow", name: "Porsche Ceramic Brake (Yellow)", hex: "#EBBE1C", type: "PCCB" },
      { id: "high-gloss-black", name: "Calipers in Gloss Black", hex: "#1A1A1A", type: "Custom" }
    ]
  }
];

export interface MarketingRepresentative {
  name: string;
  role: string;
  phone: string;
  email: string;
  avatar: string;
  location: string;
}

export const MARKETING_REPS: MarketingRepresentative[] = [
  {
    name: "Adrian Satya",
    role: "Senior Porsche Experience Consultant",
    phone: "+62 811 911 356",
    email: "adrian.satya@porsche-indonesia.co.id",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=256",
    location: "Porsche Centre Jakarta, Gandaria"
  },
  {
    name: "Clarissa Wijaya",
    role: "Porsche Exclusive Manufaktur Expert",
    phone: "+62 811 911 888",
    email: "clarissa.wijaya@porsche-indonesia.co.id",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=256",
    location: "Porsche Centre Surabaya, Ahmad Yani"
  }
];
