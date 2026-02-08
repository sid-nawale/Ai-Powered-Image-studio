// config/creditPackages.js

/**
 * Credit Packages Configuration
 * All amounts are in paise (100 paise = 1 INR)
 */
export const CREDIT_PACKAGES = {
  starter: {
    id: 'starter',
    name: 'Starter Pack',
    credits: 100,
    amount: 9900, // ₹99
    currency: 'INR',
    description: 'Perfect for trying out our AI tools',
    popular: false,
    discount: 0
  },
  popular: {
    id: 'popular',
    name: 'Popular Pack',
    credits: 500,
    amount: 44900, // ₹449 (10% discount)
    currency: 'INR',
    description: 'Best for regular users',
    popular: true,
    discount: 10,
    savings: 4950 // ₹49.50 saved
  },
  value: {
    id: 'value',
    name: 'Best Value',
    credits: 1000,
    amount: 79900, // ₹799 (20% discount)
    currency: 'INR',
    description: 'Maximum value for your money',
    popular: false,
    discount: 20,
    savings: 19900 // ₹199 saved
  },
  premium: {
    id: 'premium',
    name: 'Premium Pack',
    credits: 2500,
    amount: 174900, // ₹1749 (30% discount)
    currency: 'INR',
    description: 'For power users and businesses',
    popular: false,
    discount: 30,
    savings: 74850 // ₹748.50 saved
  }
};

/**
 * Credit cost per operation type
 * Adjust based on your AI service costs
 */
export const OPERATION_COSTS = {
  'text-to-image': 5,      // 5 credits per image generation
  'background-removal': 2,  // 2 credits per background removal
  'enhancement': 3,         // 3 credits per enhancement
  'resize': 1,             // 1 credit per resize
  'crop': 1,               // 1 credit per crop
  'convert': 1             // 1 credit per format conversion
};

/**
 * Get package by ID
 */
export function getPackageById(packageId) {
  return CREDIT_PACKAGES[packageId] || null;
}

/**
 * Get all packages as array
 */
export function getAllPackages() {
  return Object.values(CREDIT_PACKAGES);
}

/**
 * Validate package ID
 */
export function isValidPackageId(packageId) {
  return packageId in CREDIT_PACKAGES;
}

/**
 * Get credit cost for an operation
 */
export function getOperationCost(operationType) {
  return OPERATION_COSTS[operationType] || 0;
}

/**
 * Calculate per-credit price for a package
 */
export function getPricePerCredit(packageId) {
  const pkg = getPackageById(packageId);
  if (!pkg) return null;
  return (pkg.amount / pkg.credits).toFixed(2);
}