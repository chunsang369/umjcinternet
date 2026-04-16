// ============================================================
// ConnectEase Korea — Data Layer
// ============================================================

const PLANS = [
  // ── KT ─────────────────────────────────────
  { id: 'kt-int-100', provider: 'KT', speed: '100Mbps', type: 'internet', tvTier: null, monthlyFee: '23,100', installationFee: '36,300' },
  { id: 'kt-int-500', provider: 'KT', speed: '500Mbps', type: 'internet', tvTier: null, monthlyFee: '34,100', installationFee: '36,300' },
  { id: 'kt-int-1g', provider: 'KT', speed: '1Gbps', type: 'internet', tvTier: null, monthlyFee: '38,500', installationFee: '36,300' },

  { id: 'kt-bdl-100-eco', provider: 'KT', speed: '100Mbps', type: 'bundle', tvTier: 'Economy', monthlyFee: '39,600', installationFee: '36,300' },
  { id: 'kt-bdl-100-std', provider: 'KT', speed: '100Mbps', type: 'bundle', tvTier: 'Standard', monthlyFee: '44,000', installationFee: '36,300' },
  { id: 'kt-bdl-100-prm', provider: 'KT', speed: '100Mbps', type: 'bundle', tvTier: 'Premium', monthlyFee: '45,100', installationFee: '36,300' },
  { id: 'kt-bdl-500-eco', provider: 'KT', speed: '500Mbps', type: 'bundle', tvTier: 'Economy', monthlyFee: '45,100', installationFee: '36,300' },
  { id: 'kt-bdl-500-std', provider: 'KT', speed: '500Mbps', type: 'bundle', tvTier: 'Standard', monthlyFee: '49,500', installationFee: '36,300' },
  { id: 'kt-bdl-500-prm', provider: 'KT', speed: '500Mbps', type: 'bundle', tvTier: 'Premium', monthlyFee: '50,600', installationFee: '36,300' },
  { id: 'kt-bdl-1g-eco', provider: 'KT', speed: '1Gbps', type: 'bundle', tvTier: 'Economy', monthlyFee: '49,500', installationFee: '36,300' },
  { id: 'kt-bdl-1g-std', provider: 'KT', speed: '1Gbps', type: 'bundle', tvTier: 'Standard', monthlyFee: '55,000', installationFee: '36,300' },

  // ── SK Broadband ───────────────────────────
  { id: 'sk-int-100', provider: 'SK Broadband', speed: '100Mbps', type: 'internet', tvTier: null, monthlyFee: '23,100', installationFee: '36,300' },
  { id: 'sk-int-500', provider: 'SK Broadband', speed: '500Mbps', type: 'internet', tvTier: null, monthlyFee: '34,100', installationFee: '36,300' },
  { id: 'sk-int-1g', provider: 'SK Broadband', speed: '1Gbps', type: 'internet', tvTier: null, monthlyFee: '39,600', installationFee: '36,300' },

  { id: 'sk-bdl-100-eco', provider: 'SK Broadband', speed: '100Mbps', type: 'bundle', tvTier: 'Economy', monthlyFee: '39,600', installationFee: '36,300' },
  { id: 'sk-bdl-100-std', provider: 'SK Broadband', speed: '100Mbps', type: 'bundle', tvTier: 'Standard', monthlyFee: '42,900', installationFee: '36,300' },
  { id: 'sk-bdl-100-prm', provider: 'SK Broadband', speed: '100Mbps', type: 'bundle', tvTier: 'Premium', monthlyFee: '46,200', installationFee: '36,300' },
  { id: 'sk-bdl-500-eco', provider: 'SK Broadband', speed: '500Mbps', type: 'bundle', tvTier: 'Economy', monthlyFee: '46,200', installationFee: '36,300' },
  { id: 'sk-bdl-500-std', provider: 'SK Broadband', speed: '500Mbps', type: 'bundle', tvTier: 'Standard', monthlyFee: '49,500', installationFee: '36,300' },
  { id: 'sk-bdl-500-prm', provider: 'SK Broadband', speed: '500Mbps', type: 'bundle', tvTier: 'Premium', monthlyFee: '49,500', installationFee: '36,300' },
  { id: 'sk-bdl-1g-eco', provider: 'SK Broadband', speed: '1Gbps', type: 'bundle', tvTier: 'Economy', monthlyFee: '48,400', installationFee: '36,300' },
  { id: 'sk-bdl-1g-std', provider: 'SK Broadband', speed: '1Gbps', type: 'bundle', tvTier: 'Standard', monthlyFee: '51,700', installationFee: '36,300' },
  { id: 'sk-bdl-1g-prm', provider: 'SK Broadband', speed: '1Gbps', type: 'bundle', tvTier: 'Premium', monthlyFee: '55,000', installationFee: '36,300' },

  // ── LG U+ ──────────────────────────────────
  { id: 'lg-int-100', provider: 'LG U+', speed: '100Mbps', type: 'internet', tvTier: null, monthlyFee: '22,000', installationFee: '36,300' },
  { id: 'lg-int-500', provider: 'LG U+', speed: '500Mbps', type: 'internet', tvTier: null, monthlyFee: '33,000', installationFee: '36,300' },
  { id: 'lg-int-1g', provider: 'LG U+', speed: '1Gbps', type: 'internet', tvTier: null, monthlyFee: '38,500', installationFee: '36,300' },

  { id: 'lg-bdl-100-eco', provider: 'LG U+', speed: '100Mbps', type: 'bundle', tvTier: 'Economy', monthlyFee: '39,600', installationFee: '36,300' },
  { id: 'lg-bdl-100-std', provider: 'LG U+', speed: '100Mbps', type: 'bundle', tvTier: 'Standard', monthlyFee: '42,900', installationFee: '36,300' },
  { id: 'lg-bdl-100-prm', provider: 'LG U+', speed: '100Mbps', type: 'bundle', tvTier: 'Premium', monthlyFee: '45,100', installationFee: '36,300' },
  { id: 'lg-bdl-500-eco', provider: 'LG U+', speed: '500Mbps', type: 'bundle', tvTier: 'Economy', monthlyFee: '45,100', installationFee: '36,300' },
  { id: 'lg-bdl-500-std', provider: 'LG U+', speed: '500Mbps', type: 'bundle', tvTier: 'Standard', monthlyFee: '48,400', installationFee: '36,300' },
  { id: 'lg-bdl-500-prm', provider: 'LG U+', speed: '500Mbps', type: 'bundle', tvTier: 'Premium', monthlyFee: '50,600', installationFee: '36,300' },
  { id: 'lg-bdl-1g-eco', provider: 'LG U+', speed: '1Gbps', type: 'bundle', tvTier: 'Economy', monthlyFee: '50,600', installationFee: '36,300' },
  { id: 'lg-bdl-1g-std', provider: 'LG U+', speed: '1Gbps', type: 'bundle', tvTier: 'Standard', monthlyFee: '53,900', installationFee: '36,300' },
  { id: 'lg-bdl-1g-prm', provider: 'LG U+', speed: '1Gbps', type: 'bundle', tvTier: 'Premium', monthlyFee: '56,100', installationFee: '36,300' }
];

const TV_TIER_DESC = {
  'Economy': '~180 channels. Budget-friendly option for basic TV viewing.',
  'Standard': '~211–235 channels. Most popular option for general households.',
  'Premium': '235+ channels + VOD content. Best for families who watch a lot of TV.'
};
