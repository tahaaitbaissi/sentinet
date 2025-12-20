import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { Shield, List, RefreshCw } from "lucide-react";
import { LoadingSpinner } from "../common/LoadingSpinner";
import { Button } from "../common/Button";

interface Command {
  command: string;
  ip: string;
  duration?: number;
  timestamp: number;
  status: "pending" | "executed"; // Inferred, though backend only returns pending usually
}

interface QueueResponse {
  queue_size: number;
  commands: Command[];
}

export default function ControlsPage() {
  const [ipToBlock, setIpToBlock] = useState("");
  const [duration, setDuration] = useState(60);
  const [loading, setLoading] = useState(false);
  const [queue, setQueue] = useState<Command[]>([]);
  const [queueLoading, setQueueLoading] = useState(false);

  const fetchQueue = async () => {
    setQueueLoading(true);
    try {
      const response = await fetch("/api/control/queue");
      if (response.ok) {
        const data: QueueResponse = await response.json();
        setQueue(data.commands || []);
      }
    } catch (error) {
      console.error("Failed to fetch queue", error);
    } finally {
      setQueueLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, []);

  const handleBlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ipToBlock) {
      toast.error("Please enter an IP address");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/control/block-ip", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ip: ipToBlock,
          duration: Number(duration),
        }),
      });

      if (response.ok) {
        toast.success(`Block command aimed at ${ipToBlock} queued successfully`);
        setIpToBlock("");
        fetchQueue();
      } else {
        toast.error("Failed to queue block command");
      }
    } catch (error) {
      toast.error("Error connecting to backend");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold mb-6">Network Controls</h1>

      {/* Manual Block Form */}
      <div className="bg-white rounded-xl border-2 border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="text-red-600" size={28} />
          <h2 className="text-2xl font-bold">Manual IP Block</h2>
        </div>
        <p className="text-gray-600 mb-4">
          Manually queue a block command for a specific IP address. The controller will execute this on the next poll cycle.
        </p>

        <form onSubmit={handleBlockSubmit} className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Target IP Address
            </label>
            <input
              type="text"
              value={ipToBlock}
              onChange={(e) => setIpToBlock(e.target.value)}
              placeholder="e.g., 10.0.0.5"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Duration (seconds)
            </label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              min="10"
              max="3600"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white"
          >
            {loading ? <LoadingSpinner size="sm" /> : "Queue Block Command"}
          </Button>
        </form>
      </div>

      {/* Command Queue */}
      <div className="bg-white rounded-xl border-2 border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <List className="text-blue-600" size={28} />
            <h2 className="text-2xl font-bold">Command Queue</h2>
          </div>
          <Button variant="secondary" onClick={fetchQueue} icon={<RefreshCw className={`w-4 h-4 ${queueLoading ? 'animate-spin' : ''}`} />}>
            Refresh
          </Button>
        </div>

        {queue.length === 0 ? (
          <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-gray-100">
            No pending commands in queue
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 font-semibold text-gray-700">Command</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Target IP</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Duration</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Queued At</th>
                </tr>
              </thead>
              <tbody>
                {queue.map((cmd, idx) => (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-sm">{cmd.command}</td>
                    <td className="px-4 py-3 font-mono text-sm">{cmd.ip}</td>
                    <td className="px-4 py-3 text-sm">{cmd.duration}s</td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(cmd.timestamp * 1000).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
