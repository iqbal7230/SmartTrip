import React, { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import CreateAgentModal from "../components/CreateAgentModal";

const Agents = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchAgents = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("/agents");
      setAgents(res.data);
    } catch (err) {
      console.error("Failed to fetch agents:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const handleAgentCreated = () => {
    fetchAgents();
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading agents...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Agents Management</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
        >
          Add New Agent
        </button>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        {agents.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p className="text-lg mb-2">No agents found</p>
            <p className="text-sm">Click "Add New Agent" to create your first agent.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-4 py-3 text-left">Name</th>
                  <th className="border px-4 py-3 text-left">Email</th>
                  <th className="border px-4 py-3 text-left">Phone</th>
                  <th className="border px-4 py-3 text-left">Created</th>
                </tr>
              </thead>
              <tbody>
                {agents.map((agent) => (
                  <tr key={agent._id} className="hover:bg-gray-50">
                    <td className="border px-4 py-3 font-medium">{agent.name}</td>
                    <td className="border px-4 py-3 text-gray-600">
                      {agent.email || "Not provided"}
                    </td>
                    <td className="border px-4 py-3 text-gray-600">
                      {agent.phone || "Not provided"}
                    </td>
                    <td className="border px-4 py-3 text-gray-600">
                      {new Date(agent.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CreateAgentModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onAgentCreated={handleAgentCreated}
      />
    </div>
  );
};

export default Agents;
