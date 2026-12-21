export const formatPrice = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export const formatDateTime = (d) =>
  new Date(d).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

export const CATEGORIES = [
  "Rice & Grains",
  "Pulses",
  "Oil & Ghee",
  "Spices",
  "Vegetables",
  "Fruits",
  "Dairy",
  "Snacks",
  "Beverages",
  "Household",
  "Other",
];

// Must match the order statuses in the backend Order model
export const STATUS_META = {
  placed: { label: "Placed", tone: "orange" },
  accepted: { label: "Accepted", tone: "blue" },
  shipped: { label: "Shipped", tone: "purple" },
  delivered: { label: "Delivered", tone: "green" },
  rejected: { label: "Rejected", tone: "red" },
  cancelled: { label: "Cancelled", tone: "grey" },
};

export const ACTIVE_STATUSES = ["placed", "accepted", "shipped"];
