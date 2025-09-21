import React, { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";

const AssignedBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [statusCounts, setStatusCounts] = useState({});

  const statusOptions = [
    { value: "ALL", label: "All Bookings" },
    { value: "PENDING_AGENT", label: "Pending Agent" },
    { value: "WAITING_DRIVER_REPLY", label: "Waiting Driver Reply" },
    { value: "DRIVER_ASSIGNED", label: "Driver Assigned" },
    { value: "CONFIRMED", label: "Confirmed" }
  ];

  const fetchAllBookings = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("/bookings");
      setBookings(res.data);
      
      // Calculate status counts
      const counts = res.data.reduce((acc, booking) => {
        acc[booking.status] = (acc[booking.status] || 0) + 1;
        return acc;
      }, {});
      setStatusCounts(counts);
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookingsByStatus = async (status) => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`/bookings?status=${status}`);
      setBookings(res.data);
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedStatus === "ALL") {
      fetchAllBookings();
    } else {
      fetchBookingsByStatus(selectedStatus);
    }
  }, [selectedStatus]);

  const handleStatusChange = (status) => {
    setSelectedStatus(status);
  };

  if (loading) {
    return (
      <div className="p-6 min-h-screen bg-gray-50">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading assigned bookings...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <h1 className="text-2xl font-bold mb-6">All Bookings</h1>
      
      {/* Status Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {statusOptions.slice(1).map((status) => (
          <div key={status.value} className="bg-white p-4 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{status.label}</p>
                <p className="text-2xl font-bold text-gray-900">{statusCounts[status.value] || 0}</p>
              </div>
              <div className={`w-3 h-3 rounded-full ${
                status.value === 'PENDING_AGENT' ? 'bg-red-500' :
                status.value === 'WAITING_DRIVER_REPLY' ? 'bg-yellow-500' :
                status.value === 'DRIVER_ASSIGNED' ? 'bg-green-500' :
                'bg-blue-500'
              }`}></div>
            </div>
          </div>
        ))}
      </div>

      {/* Status Filter */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="flex flex-wrap gap-2">
          {statusOptions.map((status) => (
            <button
              key={status.value}
              onClick={() => handleStatusChange(status.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedStatus === status.value
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {status.label}
              {status.value !== "ALL" && statusCounts[status.value] && (
                <span className="ml-2 bg-white bg-opacity-20 px-2 py-1 rounded-full text-xs">
                  {statusCounts[status.value]}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto bg-white shadow rounded-lg">
        {bookings.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p className="text-lg mb-2">
              {selectedStatus === "ALL" 
                ? "No bookings found" 
                : `No ${statusOptions.find(s => s.value === selectedStatus)?.label.toLowerCase()} bookings found`
              }
            </p>
            <p className="text-sm">
              {selectedStatus === "ALL" 
                ? "Bookings will appear here once they are created." 
                : "Try selecting a different status or check back later."
              }
            </p>
          </div>
        ) : (
          <table className="w-full border-collapse border border-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-4 py-2">Reference</th>
                <th className="border px-4 py-2">Customer</th>
                <th className="border px-4 py-2">Flight</th>
                <th className="border px-4 py-2">Pickup</th>
                <th className="border px-4 py-2">Hotel</th>
                <th className="border px-4 py-2">People</th>
                <th className="border px-4 py-2">Agent</th>
                <th className="border px-4 py-2">Driver</th>
                <th className="border px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id} className="text-center hover:bg-gray-50">
                  <td className="border px-4 py-2 font-mono text-sm">{b.reference || "N/A"}</td>
                  <td className="border px-4 py-2">{b.customerName}</td>
                  <td className="border px-4 py-2">{b.flight}</td>
                  <td className="border px-4 py-2">
                    {b.pickup} - {b.time}
                  </td>
                  <td className="border px-4 py-2">{b.hotel}</td>
                  <td className="border px-4 py-2">{b.people}</td>
                  <td className="border px-4 py-2">
                    {b.assignedAgent?.name || "Unassigned"}
                  </td>
                  <td className="border px-4 py-2">
                    {b.assignedDriver
                      ? `${b.assignedDriver.driverName} (${b.assignedDriver.car})`
                      : "Waiting for driver"}
                  </td>
                  <td className="border px-4 py-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      b.status === 'PENDING_AGENT' 
                        ? 'bg-red-100 text-red-800' 
                        : b.status === 'WAITING_DRIVER_REPLY' 
                        ? 'bg-yellow-100 text-yellow-800' 
                        : b.status === 'DRIVER_ASSIGNED'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {b.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AssignedBookings;
