import React from "react";

const bookings = [
  {
    id: 1,
    date: "Sat, March 11, 2023",
    wallet: "0xf3...2266",
    status: "Booked",
  },
  {
    id: 2,
    date: "Sun, March 12, 2023",
    wallet: "0xf3...2266",
    status: "Booked",
  },
  {
    id: 3,
    date: "Mon, March 13, 2023",
    wallet: "0xf3...2266",
    status: "Booked",
  },
  {
    id: 4,
    date: "Sun, April 21, 2024",
    wallet: "0x70...79C8",
    status: "Cancelled",
  },
  {
    id: 5,
    date: "Mon, April 22, 2024",
    wallet: "0x70...79C8",
    status: "Active",
  },
];

const statusStyles = {
  Booked: "bg-[#683829] text-white",
  Cancelled: "bg-yellow-500 text-white",
  Active: "bg-green-500 text-white",
};

const BookingPage = () => {
  return (
    <section className="max-w-4xl mx-auto py-14 px-6">
      <h2 className="text-4xl text-center font-semibold mb-12">Bookings</h2>

      {/* Booking List */}
      <div className="space-y-6">
        {bookings.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-xl bg-gray-100 px-6 py-5"
          >
            <div>
              <p className="text-lg">{item.date}</p>
              <p className="text-sm text-gray-500">{item.wallet}</p>
            </div>

            <div className="flex gap-3">
              <span
                className={`px-4 py-1 rounded-full text-sm ${
                  statusStyles[item.status]
                }`}
              >
                {item.status}
              </span>

              {item.status === "Active" && (
                <>
                  <button className="px-4 py-1 rounded-full bg-green-600 text-white text-sm">
                    Check In
                  </button>
                  <button className="px-4 py-1 rounded-full bg-red-500 text-white text-sm">
                    Refund
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default BookingPage;
