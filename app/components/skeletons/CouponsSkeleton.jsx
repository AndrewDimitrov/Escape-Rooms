"use client";

export default function CouponsSkeleton() {
  let displayCoupons = Array.from(Array(1).keys());

  return (
    <>
      <table className="min-w-full">
        <thead>
          <tr className="text-left text-gray-400">
            <th className="py-3 px-4">
              <div className="inline-flex items-center cursor-pointer p-2 -m-2 bg-amber-950 animate-pulse"></div>
            </th>
            <th className="py-3 px-4">Code</th>
            <th className="py-3 px-4">Discount</th>
            <th className="py-3 px-4">Expires</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4 cursor-pointer hover:text-white">
              Created At ↓ ↑
            </th>
          </tr>
        </thead>
        <tbody>
          {displayCoupons.map((coupon) => (
            <tr key={coupon.id} className={`border-t border-white/10`}>
              <td className="py-3 px-4">
                <label className="inline-flex items-center cursor-pointer p-2 -m-2">
                  {" "}
                  {/* Added padding and negative margin */}
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
              </td>
              <td className="py-3 px-4 text-white"></td>
              <td className="py-3 px-4 text-white">
                {coupon.discountPercentage}%
              </td>
              <td className="py-3 px-4 text-white"></td>
              <td className="py-3 px-4">
                <span
                  className={
                    coupon.isUsed
                      ? "px-2 py-1 text-xs rounded-full bg-gray-500 text-white"
                      : new Date(coupon.expiresAt) < new Date()
                      ? "px-2 py-1 text-xs rounded-full bg-red-500/10 text-red-500"
                      : "px-2 py-1 text-xs rounded-full bg-green-500/10 text-green-500"
                  }
                >
                  {coupon.isUsed
                    ? "Used"
                    : new Date(coupon.expiresAt) < new Date()
                    ? "Expired"
                    : "Active"}
                </span>
              </td>
              <td className="py-3 px-4 text-white">
                {new Date(coupon.createdAt).toLocaleString()}
              </td>
              <td className="py-3 px-4">
                <div className="relative">
                  <button className="text-gray-400 hover:text-white transition-colors">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* Enhanced Pagination */}
      <div className="mt-6 flex justify-between items-center">
        <div className="flex items-center space-x-2 text-sm text-gray-400">
          <span>Rows per page:</span>
          <select className="bg-[#2A2A2B] text-white px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option></option>
          </select>
        </div>

        <div className="flex justify-center items-center space-x-4">
          <div className="flex items-center space-x-2">
            <button
              className={`px-2 py-1 rounded-md bg-[#2A2A2B] text-gray-400 hover:text-white`}
            >
              {"<<"}
            </button>
            <button
              className={`px-2 py-1 rounded-md bg-[#2A2A2B] text-gray-400 hover:text-white`}
            >
              {"<"}
            </button>

            <div className="flex items-center space-x-1">
              <input
                type="text"
                className="w-12 px-2 py-1 bg-[#2A2A2B] text-white rounded-md text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-gray-400">of 69</span>
            </div>

            <button
              className={`px-2 py-1 rounded-md bg-[#2A2A2B] text-gray-400 hover:text-white`}
            >
              {">"}
            </button>
            <button
              className={`px-2 py-1 rounded-md bg-[#2A2A2B] text-gray-400 hover:text-white`}
            >
              {">>"}
            </button>
          </div>
        </div>

        <div className="text-sm text-gray-400">69 of 69</div>
      </div>
    </>
  );
}
