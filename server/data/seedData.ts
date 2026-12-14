import { ReturnRecord, Vendor, Alert, ActivityLog } from '../types';

export const INITIAL_VENDORS: Vendor[] = [
  {
    id: 'VND-001',
    name: 'ABC Electronics',
    code: 'ABCE',
    category: 'Electronics',
    contactEmail: 'claims@abcelectronics.vendor.net',
    turnaroundHours: 72,
    riskLevel: 'HIGH',
    recoveryRate: 64.2,
    totalReturns: 28,
    eligibleClaims: 22,
    claimValue: 345000,
    recoveredValue: 221500,
    lostValue: 68500,
  },
  {
    id: 'VND-002',
    name: 'Nova Appliances',
    code: 'NOVA',
    category: 'Home Appliances',
    contactEmail: 'disputes@novaappliances.com',
    turnaroundHours: 48,
    riskLevel: 'MEDIUM',
    recoveryRate: 81.0,
    totalReturns: 19,
    eligibleClaims: 16,
    claimValue: 260000,
    recoveredValue: 210600,
    lostValue: 24400,
  },
  {
    id: 'VND-003',
    name: 'Vertex Mobiles',
    code: 'VRTX',
    category: 'Mobile',
    contactEmail: 'b2b-returns@vertexmobiles.in',
    turnaroundHours: 60,
    riskLevel: 'HIGH',
    recoveryRate: 71.5,
    totalReturns: 22,
    eligibleClaims: 18,
    claimValue: 310000,
    recoveredValue: 221650,
    lostValue: 48350,
  },
  {
    id: 'VND-004',
    name: 'UrbanCart Supplies',
    code: 'URBN',
    category: 'Fashion',
    contactEmail: 'vendorops@urbancart.co',
    turnaroundHours: 24,
    riskLevel: 'LOW',
    recoveryRate: 89.4,
    totalReturns: 15,
    eligibleClaims: 12,
    claimValue: 125000,
    recoveredValue: 111750,
    lostValue: 6250,
  },
  {
    id: 'VND-005',
    name: 'Prime Accessories',
    code: 'PRME',
    category: 'Accessories',
    contactEmail: 'partnercare@primeaccessories.org',
    turnaroundHours: 36,
    riskLevel: 'MEDIUM',
    recoveryRate: 83.6,
    totalReturns: 18,
    eligibleClaims: 15,
    claimValue: 165000,
    recoveredValue: 137940,
    lostValue: 13200,
  },
  {
    id: 'VND-006',
    name: 'TechNest Distribution',
    code: 'TNST',
    category: 'Computing',
    contactEmail: 'support@technestdist.com',
    turnaroundHours: 18,
    riskLevel: 'LOW',
    recoveryRate: 92.5,
    totalReturns: 12,
    eligibleClaims: 10,
    claimValue: 75000,
    recoveredValue: 69375,
    lostValue: 3125,
  },
];

export function generateSeedData(baseTimeMs: number): {
  returns: ReturnRecord[];
  alerts: Alert[];
  activities: ActivityLog[];
} {
  const returns: ReturnRecord[] = [];
  const alerts: Alert[] = [];
  const activities: ActivityLog[] = [];

  const now = new Date(baseTimeMs);

  // Helper date offset in hours
  const dateFromNow = (offsetHours: number) => {
    return new Date(baseTimeMs + offsetHours * 3600 * 1000).toISOString();
  };

  // Helper date in past
  const dateInPast = (offsetHours: number) => {
    return new Date(baseTimeMs - offsetHours * 3600 * 1000).toISOString();
  };

  // SCENARIO A — Critical (CLM-1042)
  returns.push({
    id: 'CLM-1042',
    order_id: 'ORD-984210',
    return_id: 'RET-44102',
    sku: 'ELEC-OLED-55A',
    product_name: '55" Ultra HD 4K OLED Smart Cinema Panel',
    category: 'Electronics',
    vendor_id: 'VND-001',
    vendor_name: 'ABC Electronics',
    customer_id: 'CUST-8832',
    return_reason: 'Manufacturing Defect',
    fault_type: 'VENDOR_FAULT',
    return_value: 18500,
    claimable_amount: 18500,
    return_date: dateInPast(68),
    grn_date: dateInPast(64),
    claim_deadline: dateFromNow(2.24), // 2 hours 14 mins remaining
    claim_status: 'READY_TO_CLAIM',
    claim_eligibility: true,
    evidence_status: 'COMPLETE',
    evidence_count: 5,
    evidence_items: [
      { id: 'ev-1', type: 'return_photo', name: 'Internal Panel Pixel Burn Photo.jpg', status: 'READY', fileSize: '2.4 MB', uploadedAt: dateInPast(10) },
      { id: 'ev-2', type: 'invoice', name: 'Vendor Purchase Invoice #INV-8819.pdf', status: 'READY', fileSize: '412 KB', uploadedAt: dateInPast(12) },
      { id: 'ev-3', type: 'grn', name: 'Hub Goods Receipt Note GRN-7731.pdf', status: 'READY', fileSize: '188 KB', uploadedAt: dateInPast(8) },
      { id: 'ev-4', type: 'courier_proof', name: 'Courier Return POD Waybill.pdf', status: 'READY', fileSize: '320 KB', uploadedAt: dateInPast(6) },
      { id: 'ev-5', type: 'vendor_communication', name: 'Vendor Initial Defect Acknowledgment.eml', status: 'READY', fileSize: '95 KB', uploadedAt: dateInPast(4) },
    ],
    hub: 'BLR-Central-Hub',
    priority_score: 91,
    priority_level: 'CRITICAL',
    priority_breakdown: {
      total: 91,
      valueScore: 32,
      deadlineUrgency: 34,
      evidenceReadiness: 15,
      vendorRisk: 10,
    },
    recovered_amount: 0,
    lost_amount: 0,
    created_at: dateInPast(68),
    updated_at: dateInPast(2),
  });

  // SCENARIO B — At Risk (CLM-1043)
  returns.push({
    id: 'CLM-1043',
    order_id: 'ORD-984211',
    return_id: 'RET-44103',
    sku: 'HOME-AIR-PUR2',
    product_name: 'Dual-HEPA Filter Smart Air Purifier 450m³/h',
    category: 'Home Appliances',
    vendor_id: 'VND-002',
    vendor_name: 'Nova Appliances',
    customer_id: 'CUST-8833',
    return_reason: 'Defective Product',
    fault_type: 'VENDOR_FAULT',
    return_value: 7200,
    claimable_amount: 7200,
    return_date: dateInPast(38),
    grn_date: dateInPast(34),
    claim_deadline: dateFromNow(34.5), // 34.5 hours remaining
    claim_status: 'PENDING_REVIEW',
    claim_eligibility: true,
    evidence_status: 'PARTIAL',
    evidence_count: 4,
    evidence_items: [
      { id: 'ev-6', type: 'return_photo', name: 'Motor Failure Video Clip.mp4', status: 'READY', fileSize: '8.1 MB', uploadedAt: dateInPast(20) },
      { id: 'ev-7', type: 'invoice', name: 'Invoice #NOVA-9901.pdf', status: 'READY', fileSize: '350 KB', uploadedAt: dateInPast(20) },
      { id: 'ev-8', type: 'grn', name: 'Hub GRN Receipt.pdf', status: 'READY', fileSize: '190 KB', uploadedAt: dateInPast(18) },
      { id: 'ev-9', type: 'courier_proof', name: 'BlueDart Tracking Sheet.pdf', status: 'READY', fileSize: '210 KB', uploadedAt: dateInPast(15) },
      { id: 'ev-10', type: 'vendor_communication', name: 'Warranty Claim Notice', status: 'MISSING' },
    ],
    hub: 'DEL-North-Fulfillment',
    priority_score: 58,
    priority_level: 'HIGH',
    priority_breakdown: {
      total: 58,
      valueScore: 18,
      deadlineUrgency: 18,
      evidenceReadiness: 12,
      vendorRisk: 10,
    },
    recovered_amount: 0,
    lost_amount: 0,
    created_at: dateInPast(38),
    updated_at: dateInPast(12),
  });

  // SCENARIO C — Safe (CLM-1044)
  returns.push({
    id: 'CLM-1044',
    order_id: 'ORD-984212',
    return_id: 'RET-44104',
    sku: 'ACC-ANC-PRO',
    product_name: 'Studio Master Noise-Cancelling Wireless Headset',
    category: 'Accessories',
    vendor_id: 'VND-005',
    vendor_name: 'Prime Accessories',
    customer_id: 'CUST-8834',
    return_reason: 'Damaged on Arrival',
    fault_type: 'VENDOR_FAULT',
    return_value: 12800,
    claimable_amount: 12800,
    return_date: dateInPast(14),
    grn_date: dateInPast(10),
    claim_deadline: dateFromNow(96), // 4 days remaining
    claim_status: 'ELIGIBLE',
    claim_eligibility: true,
    evidence_status: 'PARTIAL',
    evidence_count: 3,
    evidence_items: [
      { id: 'ev-11', type: 'return_photo', name: 'Cracked Headband Close-up.jpg', status: 'READY', fileSize: '1.8 MB', uploadedAt: dateInPast(8) },
      { id: 'ev-12', type: 'invoice', name: 'Tax Invoice PRME-421.pdf', status: 'READY', fileSize: '290 KB', uploadedAt: dateInPast(8) },
      { id: 'ev-13', type: 'grn', name: 'Inbound GRN Log.pdf', status: 'READY', fileSize: '175 KB', uploadedAt: dateInPast(6) },
      { id: 'ev-14', type: 'courier_proof', name: 'Logistics Damaged Box Scan', status: 'MISSING' },
      { id: 'ev-15', type: 'vendor_communication', name: 'Vendor Escalation Thread', status: 'MISSING' },
    ],
    hub: 'BOM-West-Logistics',
    priority_score: 41,
    priority_level: 'MEDIUM',
    priority_breakdown: {
      total: 41,
      valueScore: 23,
      deadlineUrgency: 7,
      evidenceReadiness: 9,
      vendorRisk: 10,
    },
    recovered_amount: 0,
    lost_amount: 0,
    created_at: dateInPast(14),
    updated_at: dateInPast(6),
  });

  // SCENARIO E — High-Value but Low Urgency (CLM-1055)
  // Demonstrates system does NOT blindly prioritize only value over urgency
  returns.push({
    id: 'CLM-1055',
    order_id: 'ORD-984255',
    return_id: 'RET-44145',
    sku: 'MOB-ULTRA-24',
    product_name: 'Enterprise Ruggedized Mobile Terminal 512GB',
    category: 'Mobile',
    vendor_id: 'VND-003',
    vendor_name: 'Vertex Mobiles',
    customer_id: 'CUST-8899',
    return_reason: 'Vendor Packaging Failure',
    fault_type: 'VENDOR_FAULT',
    return_value: 65000,
    claimable_amount: 65000,
    return_date: dateInPast(8),
    grn_date: dateInPast(4),
    claim_deadline: dateFromNow(240), // 10 days away
    claim_status: 'ELIGIBLE',
    claim_eligibility: true,
    evidence_status: 'PARTIAL',
    evidence_count: 3,
    evidence_items: [
      { id: 'ev-16', type: 'return_photo', name: 'Unsealed Box Photos.jpg', status: 'READY', fileSize: '3.1 MB', uploadedAt: dateInPast(3) },
      { id: 'ev-17', type: 'invoice', name: 'Vertex Commercial Invoice.pdf', status: 'READY', fileSize: '520 KB', uploadedAt: dateInPast(3) },
      { id: 'ev-18', type: 'grn', name: 'GRN Inspection Note.pdf', status: 'READY', fileSize: '210 KB', uploadedAt: dateInPast(2) },
      { id: 'ev-19', type: 'courier_proof', name: 'Transit Manifest', status: 'MISSING' },
      { id: 'ev-20', type: 'vendor_communication', name: 'RMA Ticket Confirmation', status: 'MISSING' },
    ],
    hub: 'HYD-South-Hub',
    priority_score: 62,
    priority_level: 'HIGH',
    priority_breakdown: {
      total: 62,
      valueScore: 35,
      deadlineUrgency: 3,
      evidenceReadiness: 9,
      vendorRisk: 15,
    },
    recovered_amount: 0,
    lost_amount: 0,
    created_at: dateInPast(8),
    updated_at: dateInPast(2),
  });

  // SCENARIO F — Low-Value but Extremely Urgent (CLM-1056)
  // Demonstrates urgency elevation even for small value
  returns.push({
    id: 'CLM-1056',
    order_id: 'ORD-984256',
    return_id: 'RET-44146',
    sku: 'COMP-CBL-TH4',
    product_name: 'Thunderbolt 4 Active Optical 2m Cable',
    category: 'Computing',
    vendor_id: 'VND-006',
    vendor_name: 'TechNest Distribution',
    customer_id: 'CUST-8900',
    return_reason: 'Incorrect Specification',
    fault_type: 'VENDOR_FAULT',
    return_value: 2000,
    claimable_amount: 2000,
    return_date: dateInPast(71.6),
    grn_date: dateInPast(71.2),
    claim_deadline: dateFromNow(0.33), // 20 minutes remaining!
    claim_status: 'READY_TO_CLAIM',
    claim_eligibility: true,
    evidence_status: 'COMPLETE',
    evidence_count: 5,
    evidence_items: [
      { id: 'ev-21', type: 'return_photo', name: 'Cable Pin Specification Photo.jpg', status: 'READY', fileSize: '1.2 MB', uploadedAt: dateInPast(5) },
      { id: 'ev-22', type: 'invoice', name: 'Invoice TNST-71.pdf', status: 'READY', fileSize: '180 KB', uploadedAt: dateInPast(5) },
      { id: 'ev-23', type: 'grn', name: 'GRN Docket.pdf', status: 'READY', fileSize: '120 KB', uploadedAt: dateInPast(4) },
      { id: 'ev-24', type: 'courier_proof', name: 'Delivery Discrepancy Slip.pdf', status: 'READY', fileSize: '140 KB', uploadedAt: dateInPast(3) },
      { id: 'ev-25', type: 'vendor_communication', name: 'TechNest Email Ack.eml', status: 'READY', fileSize: '45 KB', uploadedAt: dateInPast(2) },
    ],
    hub: 'BLR-Central-Hub',
    priority_score: 61,
    priority_level: 'HIGH',
    priority_breakdown: {
      total: 61,
      valueScore: 6,
      deadlineUrgency: 35,
      evidenceReadiness: 15,
      vendorRisk: 5,
    },
    recovered_amount: 0,
    lost_amount: 0,
    created_at: dateInPast(71.6),
    updated_at: dateInPast(1),
  });

  // SCENARIO D — Lapsed Claims (Historical claims whose deadlines have passed)
  const lapsedList = [
    { id: 'CLM-1010', order: 'ORD-971001', vendor: 'ABC Electronics', vId: 'VND-001', val: 42000, cat: 'Electronics', sku: 'ELEC-SND-BAR', name: 'Atmos Surround 7.1 Soundbar System', pastHours: 28 },
    { id: 'CLM-1011', order: 'ORD-971002', vendor: 'Nova Appliances', vId: 'VND-002', val: 28500, cat: 'Home Appliances', sku: 'HOME-ESPR-X', name: 'Barista Automatic Espresso Machine', pastHours: 72 },
    { id: 'CLM-1012', order: 'ORD-971003', vendor: 'Vertex Mobiles', vId: 'VND-003', val: 14200, cat: 'Mobile', sku: 'MOB-TAB-PRO', name: '11-inch Fast OLED Tablet 128GB', pastHours: 120 },
    { id: 'CLM-1013', order: 'ORD-971004', vendor: 'Prime Accessories', vId: 'VND-005', val: 25300, cat: 'Accessories', sku: 'ACC-CAM-GMB', name: '3-Axis Motorized Camera Gimbal', pastHours: 168 },
  ];

  lapsedList.forEach((item) => {
    returns.push({
      id: item.id,
      order_id: item.order,
      return_id: `RET-${item.id.replace('CLM-', '77')}`,
      sku: item.sku,
      product_name: item.name,
      category: item.cat,
      vendor_id: item.vId,
      vendor_name: item.vendor,
      customer_id: 'CUST-EXPIRED',
      return_reason: 'Defective Product',
      fault_type: 'VENDOR_FAULT',
      return_value: item.val,
      claimable_amount: item.val,
      return_date: dateInPast(item.pastHours + 96),
      grn_date: dateInPast(item.pastHours + 88),
      claim_deadline: dateInPast(item.pastHours),
      claim_status: 'LAPSED',
      claim_eligibility: true,
      evidence_status: 'COMPLETE',
      evidence_count: 5,
      evidence_items: [],
      hub: 'DEL-North-Fulfillment',
      priority_score: 0,
      priority_level: 'LOW',
      priority_breakdown: { total: 0, valueScore: 0, deadlineUrgency: 0, evidenceReadiness: 0, vendorRisk: 0 },
      recovered_amount: 0,
      lost_amount: item.val,
      created_at: dateInPast(item.pastHours + 96),
      updated_at: dateInPast(item.pastHours),
    });
  });

  // Additional realistic urgent claims for the "Action Required" top 5 panel:
  // e.g. CLM-2081 (₹31,200, 5h 02m remaining, CRITICAL)
  returns.push({
    id: 'CLM-2081',
    order_id: 'ORD-984281',
    return_id: 'RET-44181',
    sku: 'ELEC-QLED-65',
    product_name: '65" Quantum Dot High-Refresh Smart TV',
    category: 'Electronics',
    vendor_id: 'VND-001',
    vendor_name: 'ABC Electronics',
    customer_id: 'CUST-9011',
    return_reason: 'Manufacturing Defect',
    fault_type: 'VENDOR_FAULT',
    return_value: 31200,
    claimable_amount: 31200,
    return_date: dateInPast(67),
    grn_date: dateInPast(62),
    claim_deadline: dateFromNow(5.03), // 5h 02m
    claim_status: 'READY_TO_CLAIM',
    claim_eligibility: true,
    evidence_status: 'COMPLETE',
    evidence_count: 5,
    evidence_items: [
      { id: 'ev-31', type: 'return_photo', name: 'Backlight Inverter Failure.jpg', status: 'READY', fileSize: '2.8 MB', uploadedAt: dateInPast(10) },
      { id: 'ev-32', type: 'invoice', name: 'Invoice ABCE-8910.pdf', status: 'READY', fileSize: '440 KB', uploadedAt: dateInPast(10) },
      { id: 'ev-33', type: 'grn', name: 'GRN Inbound Seal.pdf', status: 'READY', fileSize: '195 KB', uploadedAt: dateInPast(8) },
      { id: 'ev-34', type: 'courier_proof', name: 'Delhivery Return Pod.pdf', status: 'READY', fileSize: '280 KB', uploadedAt: dateInPast(6) },
      { id: 'ev-35', type: 'vendor_communication', name: 'ABC Dispute Ticket #990.eml', status: 'READY', fileSize: '110 KB', uploadedAt: dateInPast(4) },
    ],
    hub: 'BOM-West-Logistics',
    priority_score: 87,
    priority_level: 'CRITICAL',
    priority_breakdown: {
      total: 87,
      valueScore: 31,
      deadlineUrgency: 31,
      evidenceReadiness: 15,
      vendorRisk: 10,
    },
    recovered_amount: 0,
    lost_amount: 0,
    created_at: dateInPast(67),
    updated_at: dateInPast(4),
  });

  // CLM-1104 (₹7,200, 1d 08h / 32h remaining, AT RISK)
  returns.push({
    id: 'CLM-1104',
    order_id: 'ORD-984299',
    return_id: 'RET-44199',
    sku: 'FASH-LEATH-BAG',
    product_name: 'Artisan Top-Grain Leather Executive Briefcase',
    category: 'Fashion',
    vendor_id: 'VND-004',
    vendor_name: 'UrbanCart Supplies',
    customer_id: 'CUST-9032',
    return_reason: 'Vendor Packaging Failure',
    fault_type: 'VENDOR_FAULT',
    return_value: 7200,
    claimable_amount: 7200,
    return_date: dateInPast(40),
    grn_date: dateInPast(36),
    claim_deadline: dateFromNow(32), // 1d 08h
    claim_status: 'READY_TO_CLAIM',
    claim_eligibility: true,
    evidence_status: 'COMPLETE',
    evidence_count: 5,
    evidence_items: [],
    hub: 'DEL-North-Fulfillment',
    priority_score: 56,
    priority_level: 'HIGH',
    priority_breakdown: {
      total: 56,
      valueScore: 18,
      deadlineUrgency: 18,
      evidenceReadiness: 15,
      vendorRisk: 5,
    },
    recovered_amount: 0,
    lost_amount: 0,
    created_at: dateInPast(40),
    updated_at: dateInPast(6),
  });

  // Now generate remaining realistic records to reach ~55 records
  const sampleProducts = [
    { name: 'Ultra-Quiet Inverter Microwave 32L', cat: 'Home Appliances', vId: 'VND-002', vName: 'Nova Appliances', sku: 'HOME-MIC-32', price: 14500 },
    { name: 'Mechanical RGB Hot-Swap Keyboard', cat: 'Computing', vId: 'VND-006', vName: 'TechNest Distribution', sku: 'COMP-KB-RGB', price: 8900 },
    { name: 'True Wireless Active Sport Earbuds', cat: 'Accessories', vId: 'VND-005', vName: 'Prime Accessories', sku: 'ACC-EAR-SPT', price: 4200 },
    { name: 'Carbon Fiber Lightweight Laptop 14"', cat: 'Computing', vId: 'VND-006', vName: 'TechNest Distribution', sku: 'COMP-LPT-14', price: 54000 },
    { name: 'Flagship Curved Gaming Monitor 34"', cat: 'Electronics', vId: 'VND-001', vName: 'ABC Electronics', sku: 'ELEC-MON-34C', price: 38000 },
    { name: 'Smart IoT Dehumidifier & Ionizer', cat: 'Home Appliances', vId: 'VND-002', vName: 'Nova Appliances', sku: 'HOME-DEHUM-20', price: 16800 },
    { name: 'Waterproof All-Terrain Action Cam 4K', cat: 'Electronics', vId: 'VND-001', vName: 'ABC Electronics', sku: 'ELEC-CAM-ACT', price: 19500 },
    { name: 'Titanium Smartwatch Sapphire GPS', cat: 'Mobile', vId: 'VND-003', vName: 'Vertex Mobiles', sku: 'MOB-WCH-TIT', price: 24000 },
    { name: 'Pure Merino Wool Heritage Overcoat', cat: 'Fashion', vId: 'VND-004', vName: 'UrbanCart Supplies', sku: 'FASH-COAT-M', price: 11500 },
    { name: 'Fast GaN Desktop Charger 140W', cat: 'Accessories', vId: 'VND-005', vName: 'Prime Accessories', sku: 'ACC-GAN-140', price: 3400 },
    { name: 'Robotic Laser-Nav Vacuum Cleaner', cat: 'Home Appliances', vId: 'VND-002', vName: 'Nova Appliances', sku: 'HOME-ROBO-VAC', price: 28900 },
    { name: 'Wireless Ergonomic Vertical Mouse', cat: 'Computing', vId: 'VND-006', vName: 'TechNest Distribution', sku: 'COMP-MSE-ERG', price: 2800 },
    { name: '5G Enterprise Dual SIM Router', cat: 'Mobile', vId: 'VND-003', vName: 'Vertex Mobiles', sku: 'MOB-RTR-5G', price: 17200 },
    { name: 'Premium Silk Jacquard Evening Blazer', cat: 'Fashion', vId: 'VND-004', vName: 'UrbanCart Supplies', sku: 'FASH-BLZR-SLK', price: 9800 },
  ];

  const hubs = ['BLR-Central-Hub', 'DEL-North-Fulfillment', 'BOM-West-Logistics', 'HYD-South-Hub', 'MAA-Gateway'];
  const reasons = [
    { text: 'Defective Product', fault: 'VENDOR_FAULT' as const, eligible: true },
    { text: 'Wrong Item', fault: 'VENDOR_FAULT' as const, eligible: true },
    { text: 'Damaged on Arrival', fault: 'VENDOR_FAULT' as const, eligible: true },
    { text: 'Missing Component', fault: 'VENDOR_FAULT' as const, eligible: true },
    { text: 'Manufacturing Defect', fault: 'VENDOR_FAULT' as const, eligible: true },
    { text: 'Vendor Packaging Failure', fault: 'VENDOR_FAULT' as const, eligible: true },
    { text: 'Incorrect Specification', fault: 'VENDOR_FAULT' as const, eligible: true },
    { text: 'Changed Mind', fault: 'CUSTOMER_FAULT' as const, eligible: false },
    { text: 'Wrong Size Ordered', fault: 'CUSTOMER_FAULT' as const, eligible: false },
    { text: 'Transit Damage by Courier', fault: 'COURIER_FAULT' as const, eligible: false },
  ];

  let idCounter = 1060;
  for (let i = 0; i < 45; i++) {
    const prod = sampleProducts[i % sampleProducts.length];
    const reasonObj = reasons[i % reasons.length];
    const hub = hubs[i % hubs.length];
    const id = `CLM-${idCounter++}`;
    const orderId = `ORD-98${1000 + i}`;
    const returnId = `RET-55${100 + i}`;

    // Stagger deadlines: some in 3-20h (expiring today), some in 24-60h (at risk), some in 80-200h (safe), some resolved
    let hoursOffset = 0;
    let status: ReturnRecord['claim_status'] = 'ELIGIBLE';
    let recoveredAmt = 0;
    let lostAmt = 0;

    if (!reasonObj.eligible) {
      status = 'REJECTED';
      hoursOffset = 120;
    } else if (i < 12) {
      // Expiring today (under 24h)
      hoursOffset = 3 + (i * 1.6);
      status = i % 2 === 0 ? 'READY_TO_CLAIM' : 'PENDING_REVIEW';
    } else if (i < 24) {
      // At Risk (24h - 72h)
      hoursOffset = 25 + (i * 2.8);
      status = 'READY_TO_CLAIM';
    } else if (i < 34) {
      // Safe (> 72h)
      hoursOffset = 78 + (i * 8.5);
      status = 'ELIGIBLE';
    } else if (i < 40) {
      // Already Raised
      hoursOffset = 48 + i;
      status = 'RAISED';
    } else {
      // Resolved / Approved
      hoursOffset = -24;
      status = 'RESOLVED';
      recoveredAmt = prod.price;
    }

    const claimable = reasonObj.eligible ? prod.price : 0;
    const deadlineStr = dateFromNow(hoursOffset);
    const returnDateStr = dateInPast(hoursOffset > 0 ? 72 - (hoursOffset % 48) : 96);

    const isLapsed = hoursOffset <= 0 && status !== 'RESOLVED';
    if (isLapsed) {
      status = 'LAPSED';
      lostAmt = claimable;
    }

    const vendorObj = INITIAL_VENDORS.find(v => v.id === prod.vId) || INITIAL_VENDORS[0];
    const evidenceCount = reasonObj.eligible ? (i % 3 === 0 ? 5 : i % 2 === 0 ? 4 : 3) : 1;
    const evidenceStatus = evidenceCount === 5 ? 'COMPLETE' : evidenceCount > 2 ? 'PARTIAL' : 'MISSING';

    const scoreObj = reasonObj.eligible && status !== 'RESOLVED' && !isLapsed
      ? {
          total: Math.min(95, Math.max(25, Math.round(30 + (hoursOffset < 24 ? 35 : hoursOffset < 72 ? 20 : 5) + (prod.price / 3000)))),
          valueScore: Math.min(35, Math.round((prod.price / 40000) * 35)),
          deadlineUrgency: hoursOffset < 24 ? 32 : hoursOffset < 72 ? 18 : 6,
          evidenceReadiness: evidenceCount === 5 ? 15 : 10,
          vendorRisk: vendorObj.riskLevel === 'HIGH' ? 15 : vendorObj.riskLevel === 'MEDIUM' ? 10 : 5,
        }
      : { total: 0, valueScore: 0, deadlineUrgency: 0, evidenceReadiness: 0, vendorRisk: 0 };

    let pLevel: ReturnRecord['priority_level'] = 'LOW';
    if (scoreObj.total >= 80) pLevel = 'CRITICAL';
    else if (scoreObj.total >= 55) pLevel = 'HIGH';
    else if (scoreObj.total >= 30) pLevel = 'MEDIUM';

    returns.push({
      id,
      order_id: orderId,
      return_id: returnId,
      sku: prod.sku,
      product_name: prod.name,
      category: prod.cat,
      vendor_id: prod.vId,
      vendor_name: prod.vName,
      customer_id: `CUST-7${100 + i}`,
      return_reason: reasonObj.text,
      fault_type: reasonObj.fault,
      return_value: prod.price,
      claimable_amount: claimable,
      return_date: returnDateStr,
      grn_date: returnDateStr,
      claim_deadline: deadlineStr,
      claim_status: status,
      claim_eligibility: reasonObj.eligible,
      evidence_status: evidenceStatus,
      evidence_count: evidenceCount,
      evidence_items: [
        { id: `ev-${id}-1`, type: 'return_photo', name: `${prod.sku}_defect_scan.jpg`, status: 'READY', fileSize: '1.9 MB', uploadedAt: returnDateStr },
        { id: `ev-${id}-2`, type: 'invoice', name: `INV_${orderId}.pdf`, status: 'READY', fileSize: '320 KB', uploadedAt: returnDateStr },
        { id: `ev-${id}-3`, type: 'grn', name: `GRN_${returnId}.pdf`, status: 'READY', fileSize: '160 KB', uploadedAt: returnDateStr },
        { id: `ev-${id}-4`, type: 'courier_proof', name: `Courier_Slip_${orderId}.pdf`, status: evidenceCount >= 4 ? 'READY' : 'MISSING', fileSize: '210 KB' },
        { id: `ev-${id}-5`, type: 'vendor_communication', name: 'Vendor_Email_Thread.eml', status: evidenceCount === 5 ? 'READY' : 'MISSING', fileSize: '85 KB' },
      ],
      hub,
      priority_score: scoreObj.total,
      priority_level: pLevel,
      priority_breakdown: scoreObj,
      claim_raised_at: status === 'RAISED' || status === 'RESOLVED' ? dateInPast(12) : null,
      claim_resolved_at: status === 'RESOLVED' ? dateInPast(4) : null,
      recovered_amount: recoveredAmt,
      lost_amount: lostAmt,
      created_at: returnDateStr,
      updated_at: dateInPast(2),
    });
  }

  // Pre-seed Alerts
  alerts.push(
    {
      id: 'ALT-1',
      claim_id: 'CLM-1042',
      type: 'DEADLINE',
      severity: 'CRITICAL',
      title: 'Urgent Deadline Window Closing',
      description: 'CLM-1042 (₹18,500, ABC Electronics) expires in ~2 hours. Evidence package complete and ready.',
      amount: 18500,
      hours_left: 2.24,
      timestamp: dateInPast(0.5),
      dismissed: false,
    },
    {
      id: 'ALT-2',
      claim_id: 'CLM-2081',
      type: 'HIGH_VALUE',
      severity: 'CRITICAL',
      title: 'High-Value Claim Approaching Limit',
      description: 'CLM-2081 (₹31,200) for 65" Quantum Dot TV has only 5 hours remaining before claim window lapses.',
      amount: 31200,
      hours_left: 5.03,
      timestamp: dateInPast(1),
      dismissed: false,
    },
    {
      id: 'ALT-3',
      claim_id: 'CLM-1043',
      type: 'EVIDENCE',
      severity: 'HIGH',
      title: 'Evidence Incomplete for At-Risk Return',
      description: 'CLM-1043 (₹7,200) requires 1 missing item (Warranty Notice) before it can be submitted.',
      amount: 7200,
      hours_left: 34.5,
      timestamp: dateInPast(2),
      dismissed: false,
    },
    {
      id: 'ALT-4',
      claim_id: 'CLM-1010',
      type: 'LAPSED',
      severity: 'MEDIUM',
      title: 'Claim Submission Deadline Expired',
      description: 'CLM-1010 (₹42,000) expired unfiled. ₹42,000 written off to lost vendor recovery.',
      amount: 42000,
      timestamp: dateInPast(28),
      dismissed: false,
    },
    {
      id: 'ALT-5',
      claim_id: 'CLM-1056',
      type: 'DEADLINE',
      severity: 'CRITICAL',
      title: 'Final 20-Minute Submission Call',
      description: 'CLM-1056 (₹2,000) expires in 20 minutes. Evidence ready for instant submission.',
      amount: 2000,
      hours_left: 0.33,
      timestamp: dateInPast(0.1),
      dismissed: false,
    }
  );

  // Pre-seed Activity Log
  activities.push(
    {
      id: 'ACT-1',
      timestamp: dateInPast(0.2),
      user: 'ClaimRadar Engine',
      action: 'CRITICAL_ALERT_EMITTED',
      details: 'Flagged CLM-1042 as CRITICAL: 02h 14m remaining with ₹18,500 recovery value.',
      claim_id: 'CLM-1042',
      badge: 'URGENT',
    },
    {
      id: 'ACT-2',
      timestamp: dateInPast(0.8),
      user: 'Harman Sadhwani',
      action: 'EVIDENCE_PACKAGE_COMPILED',
      details: 'Compiled 5/5 evidence documents for 55" Ultra HD OLED return (CLM-1042).',
      claim_id: 'CLM-1042',
      badge: 'EVIDENCE',
    },
    {
      id: 'ACT-3',
      timestamp: dateInPast(1.5),
      user: 'ClaimRadar AI',
      action: 'ELIGIBILITY_DETECTED',
      details: 'Automated verification confirmed VENDOR_FAULT (Manufacturing Defect) on RET-44102.',
      claim_id: 'CLM-1042',
      badge: 'AUTO',
    },
    {
      id: 'ACT-4',
      timestamp: dateInPast(3.2),
      user: 'Rohit Diwaker',
      action: 'CLAIM_RAISED',
      details: 'Raised claim CLM-1038 with Nova Appliances for ₹14,500 Microwave defect.',
      claim_id: 'CLM-1038',
      badge: 'RAISED',
    },
    {
      id: 'ACT-5',
      timestamp: dateInPast(5.6),
      user: 'Harman Sadhwani',
      action: 'CLAIM_RESOLVED',
      details: 'Successfully resolved CLM-1035 with Prime Accessories: ₹12,800 fully recovered.',
      claim_id: 'CLM-1035',
      badge: 'RECOVERED',
    },
    {
      id: 'ACT-6',
      timestamp: dateInPast(8.0),
      user: 'Rishabh Kumar Gond',
      action: 'BATCH_IMPORT',
      details: 'Imported 18 returns from BLR and DEL hub manifests.',
      badge: 'IMPORT',
    },
    {
      id: 'ACT-7',
      timestamp: dateInPast(24.0),
      user: 'ClaimRadar Engine',
      action: 'SYSTEM_AUDIT',
      details: 'Daily recovery audit completed: ₹3.4L currently at risk across 47 active returns.',
      badge: 'AUDIT',
    }
  );

  return { returns, alerts, activities };
}
