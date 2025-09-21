import React, { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";

const AssignAgentModal = ({ open, onClose, booking, onAssigned }) => {
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState("");
  const [loading, setLoading] = useState(false);
  const [agentsLoading, setAgentsLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setAgentsLoading(true);
      axiosInstance.get("/agents")
        .then((res) => setAgents(res.data))
        .catch((error) => console.error("Failed to fetch agents:", error))
        .finally(() => setAgentsLoading(false));
    }
  }, [open]);

  const handleAssign = async () => {
    if (!selectedAgent) return;
    
    setLoading(true);
    try {
      await axiosInstance.put(`/bookings/${booking._id}/assign-agent`, {
        agentId: selectedAgent,
      });
      onAssigned();
      onClose();
    } catch (error) {
      console.error("Failed to assign agent:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={onClose}
        ></div>

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Assign Agent
                </h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-500">
                    Assign an agent to handle the booking for <span className="font-medium text-gray-900">{booking?.customerName}</span>
                  </p>
                </div>
                
                {/* Booking Details */}
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Flight:</span>
                      <p className="text-gray-900">{booking?.flight}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Pickup:</span>
                      <p className="text-gray-900">{booking?.pickup}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Time:</span>
                      <p className="text-gray-900">{booking?.time}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">People:</span>
                      <p className="text-gray-900">{booking?.people}</p>
                    </div>
                  </div>
                </div>

                {/* Agent Selection */}
                <div className="mt-4">
                  <label htmlFor="agent-select" className="block text-sm font-medium text-gray-700 mb-2">
                    Select Agent
                  </label>
                  {agentsLoading ? (
                    <div className="flex items-center justify-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                      <span className="ml-2 text-sm text-gray-500">Loading agents...</span>
                    </div>
                  ) : (
                    <select
                      id="agent-select"
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                      value={selectedAgent}
                      onChange={(e) => setSelectedAgent(e.target.value)}
                    >
                      <option value="">Choose an agent...</option>
                      {agents.map((a) => (
                        <option key={a._id} value={a._id}>
                          {a.name} {a.email && `(${a.email})`}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleAssign}
              disabled={!selectedAgent || loading}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Assigning...
                </>
              ) : (
                'Assign Agent'
              )}
            </button>
            <button
              type="button"
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignAgentModal;
