import geoip from "fast-geoip";

// Helper function to check if IP is private
function isPrivateIP(ip) {
  // Handle IPv6 localhost
  if (ip === "::1" || ip === "::ffff:127.0.0.1") {
    return true;
  }

  // Check if it's a private IPv4 address
  const parts = ip.split(".");
  if (parts.length === 4) {
    const firstOctet = parseInt(parts[0], 10);
    const secondOctet = parseInt(parts[1], 10);

    // Check private IP ranges
    if (
      firstOctet === 10 || // 10.0.0.0 - 10.255.255.255
      (firstOctet === 172 && secondOctet >= 16 && secondOctet <= 31) || // 172.16.0.0 - 172.31.255.255
      (firstOctet === 192 && secondOctet === 168) || // 192.168.0.0 - 192.168.255.255
      ip === "127.0.0.1" // localhost
    ) {
      return true;
    }
  }
  return false;
}

export async function getGeoData(ip) {
  // Always use test location in development
  console.log(process.env.NODE_ENV);
  if (process.env.NODE_ENV === "development") {
    return {
      country: "US",
      region: "California",
      city: "San Francisco",
    };
  }

  if (!ip || isPrivateIP(ip)) {
    return null;
  }

  try {
    const geo = await geoip.lookup(ip);
    if (!geo) {
      return null;
    }

    return {
      country: geo.country || null,
      region: geo.region || null,
      city: geo.city || null,
    };
  } catch (error) {
    return null;
  }
}
