import React from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts"

const CustomBarChart = ({ data }) => {
  const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444"]

  const CustomToolTip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 shadow-md rounded-lg border border-gray-300">
          <p className="text-xs font-semibold text-gray-800 mb-2">
            {payload[0].payload.name}
          </p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm text-gray-600">
              <span style={{ color: entry.color }} className="font-medium">
                {entry.name}:
              </span>{" "}
              {entry.value}
            </p>
          ))}
        </div>
      )
    }

    return null
  }

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart
        data={data}
        margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />

        <XAxis
          dataKey="name"
          tick={{ fill: "#666", fontSize: 12 }}
          axisLine={{ stroke: "#ddd" }}
        />

        <YAxis tick={{ fill: "#666", fontSize: 12 }} axisLine={{ stroke: "#ddd" }} />

        <Tooltip content={<CustomToolTip />} cursor={{ fill: "rgba(0,0,0,0.05)" }} />

        <Legend />

        <Bar dataKey="Scheduled" stackId="a" fill="#3B82F6" radius={[8, 8, 0, 0]} />
        <Bar dataKey="Completed" stackId="a" fill="#10B981" radius={[8, 8, 0, 0]} />
        <Bar dataKey="Cancelled" stackId="a" fill="#EF4444" radius={[8, 8, 0, 0]} />
        <Bar dataKey="Available" stackId="b" fill="#F59E0B" radius={[8, 8, 0, 0]} />
        <Bar dataKey="Occupied" stackId="b" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export default CustomBarChart
